// Teleprompter com Controle Remoto.
//
// The direction is one-way: the COMPUTER controls the PHONE. Each device
// picks its role once on the "inicio" screen (remembered per device):
// - "leitura" is the phone's role. Giant scrolling script, camera preview
//   with a blinking REC badge and timer, in-browser recording with
//   review / download / discard. There is NO button bar on the phone:
//   the computer drives everything remotely, so the phone screen shows
//   only the text and the camera; tapping the screen briefly reveals a
//   discreet "Ajustes" button that opens the local settings sheet. The
//   preview starts at the BOTTOM of the screen, out of the way of the
//   reading guide, can be dragged anywhere with a finger or mouse, and
//   then stays exactly where it was dropped (the spot is remembered on
//   the device). The line being read stays at a fixed guide glued to the
//   very TOP of the screen, right under the front camera, so the
//   presenter's eyes barely move and it looks like they are talking to
//   the lens instead of reading. It polls the server every ~600 ms with a
//   plain interval loop (no focus pause, no retry backoff) and applies
//   remote commands (start, pause, restart, camera, record, settings) as
//   they arrive, so the presenter never touches the phone. A second plain
//   interval loop polls the shared state every ~1 s and applies script
//   changes typed on the computer — the script used to travel only via
//   React Query's refetchInterval, which pauses in an unfocused webview,
//   so a script saved on the computer never showed up on the phone. Starting a
//   recording automatically starts the scroll too — one click on
//   "Iniciar gravação" (remote or local) begins recording AND rolling,
//   so the presenter never needs a second click on "Começar".
// - "controle" is the computer's role: the remote control. Compact buttons
//   that write commands to the server (the phone picks them up within a
//   second), plus script and settings editors. Typing the script on the
//   computer sends it to the phone on its own (auto-save after ~1 s), and
//   the control view mirrors the phone with a live scrolling preview of
//   the text, so the person at the computer can read along while the
//   phone records. The phone never controls anything. Muse can send the
//   same commands from the chat by calling the `sendCommand` action.
//   When a take ends, the phone UPLOADS it to the server right away
//   (auto-save): the video is stored with Muse and listed in the
//   computer panel, playable and downloadable from there. Saving used
//   to be only a browser download on the phone, and that silently
//   failed for every take after the first — the presenter recorded
//   ten takes and found one file. Now the upload IS the save: while
//   it runs the phone reports "uploading", when it lands it reports
//   "review" (re-sent every couple of seconds while the take waits,
//   because that report is the signal the panel reads), and if every
//   upload attempt fails it reports "uploadError" and keeps the take
//   in memory with a retry button instead of pretending it saved.
//   The panel's Salvar then just confirms the stored take (the phone
//   returns to the reading screen; the take stays on the server) and
//   Descartar deletes it from the server — the presenter decides
//   without ever picking the phone up and losing its position. A
//   "Baixar uma cópia" button on the review screen still downloads
//   the video onto the phone itself, as a backup.
//   The review screen's own way back is its big "Gravar de novo"
//   button: it returns to the reading screen and KEEPS the stored
//   take — the same confirm path as the panel's Salvar. (It used to
//   delete the take from the server, just like Descartar, so the
//   presenter lost takes by simply going back to record another.)
//   Descartar, on the phone and on the panel alike, is two-step and
//   says plainly that it deletes the video from the server (Muse)
//   for good, so nobody taps it just to leave the review screen.
// - The phone can also lie on its side: the shared `rotation` setting
//   (0 = upright, 90 / -90 = sideways) is the position the presenter
//   CHOSE, picked on the phone (a quick switch on the reading screen
//   and in the settings sheet) or from the computer panel. Both pickers
//   persist it through `updateSettings` AND send it as a command — the
//   command alone was the original bug: the saved state stayed "Em pé",
//   so the phone's state-sync loop snapped the reading screen back to
//   upright within a second of the command landing, and Deitado never
//   stuck when chosen from the computer. The CSS rotation actually
//   applied to the reading frame is the chosen position MINUS the
//   rotation the operating system has already applied to the viewport:
//   Android turns the webview itself when the phone is laid down, so
//   rotating the full 90° in CSS as well turned the text sideways a
//   second time on the real phone. The frame is sized in measured
//   pixels (not dvh/dvw units, which older Android webviews lack) with
//   the layout size swapped while sideways, so the scroll engine and
//   the preview dragging keep working in the frame's own coordinates.
//   The presenter records sideways and crops the video later when
//   editing.
// - The camera preview's remembered spot is stored in pixels of
//   whichever orientation it was dropped in. Lying the phone down
//   swaps the frame's width and height, so a spot saved upright (say
//   y = 620 on a 780-tall screen) sits far below the bottom edge of
//   the 360-tall landscape frame — the preview "disappeared" down
//   there, with only a sliver showing. The effects that re-clamped
//   the spot only ran at the moment of the rotation change and only
//   if the camera was already on; turning the camera on afterwards
//   mounted the preview at the stale spot. The rendered position is
//   now clamped against the frame's current layout size on every
//   render, so the preview is always fully on screen — in the
//   landscape frame it lands along the bottom edge, at the right
//   when it was dropped near the right — no matter when the camera
//   turns on.
// - The camera IMAGE inside the preview is a separate problem from
//   the preview's spot: the reading frame's CSS rotation turns the
//   <video> with everything else, but the camera stream's frames are
//   oriented for the phone's physical position, so with the phone
//   lying on its side the presenter saw himself sideways in the
//   preview — lying down instead of standing — even though the text
//   read correctly. Counter-rotating the video against the frame
//   (the first fix) overcorrected on the presenter's phone: he then
//   saw himself upside down, which means this phone's stream already
//   arrives turned 180° inside the sideways frame, so the video now
//   rotates WITH the frame by default — together they add up to the
//   half-turn that cancels the stream's own flip (its box swapped
//   when turned ±90°, so it still fills the preview). A "Girar
//   imagem" button on the preview itself still cycles any extra 90°
//   steps, remembered on this device, for phones whose camera
//   delivers its frames turned another way. Only the preview is
//   rotated; the recorded stream is untouched (the presenter
//   crops/rotates the take when editing, as planned).

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { fileToBase64 } from "@hatch/space-sdk/client";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";
import { api, type ApiResponse } from "./api";

const FIELDS = actionFields<typeof Actions>();

type Command = ApiResponse<typeof api, "pollCommands">["commands"][number];
type View = "inicio" | "leitura" | "controle" | "revisao";
type Role = "leitura" | "controle";
type Rotation = -90 | 0 | 90;

/**
 * The rotation the operating system has already applied to this
 * viewport, in the same convention as the presenter's chosen position:
 * 0 = portrait, 90 = the phone was turned counter-clockwise (its top
 * edge points left), -90 = clockwise (top points right), 180 = upside
 * down. `screen.orientation.angle` reports 270 for the clockwise case,
 * normalized to -90 here; `window.orientation` is the legacy fallback,
 * and the viewport's shape is the last resort.
 */
function readOsAngle(): number {
  try {
    const angle = window.screen?.orientation?.angle;
    if (typeof angle === "number") {
      const n = ((angle % 360) + 360) % 360;
      return n === 270 ? -90 : n;
    }
  } catch {
    // fall through to the legacy property
  }
  const legacy = (window as unknown as { orientation?: unknown }).orientation;
  if (typeof legacy === "number") return legacy;
  return window.innerWidth > window.innerHeight ? 90 : 0;
}

/**
 * Style for the frame that holds the reading (or review) screen, given
 * the EFFECTIVE CSS rotation (chosen position minus the system's own
 * rotation) and the viewport's measured pixel size. Upright it simply
 * fills the screen. Sideways, the frame's layout size is the screen
 * size swapped (width = screen height, height = screen width) and a
 * CSS rotation swings it into place, so everything inside — scroll
 * engine, reading guide, camera preview — lays out and measures itself
 * in landscape coordinates. An effective 90 puts the frame's top edge
 * on the phone's right side; -90 is the mirror image. Pixel sizes are
 * used instead of dvh/dvw units, which the webview on an older Android
 * phone may not support at all (the frame would collapse to nothing).
 */
function frameStyleFor(
  cssRotation: number,
  vw: number,
  vh: number,
): CSSProperties {
  if (cssRotation === 90 || cssRotation === -90) {
    return {
      position: "absolute",
      top: 0,
      left: 0,
      width: vh,
      height: vw,
      transformOrigin: "0 0",
      transform:
        cssRotation === 90
          ? "rotate(90deg) translateY(-100%)"
          : "rotate(-90deg) translateX(-100%)",
    };
  }
  if (cssRotation === 180) {
    return {
      position: "absolute",
      top: 0,
      left: 0,
      width: vw,
      height: vh,
      transform: "rotate(180deg)",
    };
  }
  return { position: "absolute", inset: 0 };
}

const COMMAND_LABELS: Record<Command["type"], string> = {
  start: "Começar a rolagem",
  pause: "Pausar a rolagem",
  restart: "Voltar ao início",
  settings: "Aplicar ajustes",
  cameraOn: "Ligar a câmera",
  cameraOff: "Desligar a câmera",
  recordStart: "Iniciar a gravação",
  recordStop: "Parar a gravação",
  discardTake: "Descartar o vídeo",
  saveTake: "Salvar o vídeo",
};

/** Strips time markers ([0-3 s], SRT counters and timestamps) from pasted text. */
function cleanScript(raw: string): string {
  return raw
    .split(/\r?\n/)
    .filter((line) => !/-->/.test(line))
    .filter((line) => !/^\s*\d+\s*$/.test(line))
    .map((line) => line.replace(/^\s*\[[^\]]*\]\s*/, ""))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

// The reading guide sits this far down from the top of the screen — glued
// to the very top edge, right where the front camera is, so the presenter's
// gaze stays on the lens while the current line passes through the guide
// band.
const READING_GUIDE_FRACTION = 0.02;

function formatClock(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function App() {
  // Each device keeps its own role: the phone stays in "leitura" and the
  // computer stays in "controle". The role is chosen once on the start
  // screen and remembered in this browser; until then we show the chooser.
  const [view, setView] = useState<View>(() => {
    try {
      const saved = window.localStorage.getItem("tp-role");
      if (saved === "leitura" || saved === "controle") return saved;
    } catch {
      // storage unavailable — fall through to the chooser
    }
    return "inicio";
  });
  const [recommendedRole] = useState<Role>(() => {
    try {
      return window.matchMedia("(pointer: coarse)").matches ||
        window.innerWidth < 820
        ? "leitura"
        : "controle";
    } catch {
      return "leitura";
    }
  });

  const chooseRole = useCallback((role: Role) => {
    try {
      window.localStorage.setItem("tp-role", role);
    } catch {
      // storage unavailable — the role lasts for this session only
    }
    setView(role);
  }, []);

  // Shared state (script + settings), mirrored locally for instant response.
  const [script, setScript] = useState("");
  const [speed, setSpeed] = useState(40);
  const [fontSize, setFontSize] = useState(44);
  const [mirror, setMirror] = useState(false);
  const speedRef = useRef(40);
  // Reading-screen orientation, shared like the other settings: 0 =
  // phone upright, 90 / -90 = phone lying on its side. The ref mirrors
  // the state for the polling loops and the preview-drag math, which
  // run outside React's render cycle.
  const [rotation, setRotation] = useState<Rotation>(0);
  const rotationRef = useRef<Rotation>(0);
  const applyRotation = useCallback((value: Rotation) => {
    rotationRef.current = value;
    setRotation(value);
  }, []);
  // A position picked on either device (or just landed as a command) a
  // moment ago: the state-sync loop must not snap the screen back to
  // the server's older copy while this pick's own save is still in
  // flight.
  const rotationIntentRef = useRef<{ value: Rotation; at: number } | null>(
    null,
  );
  const noteRotationIntent = useCallback((value: Rotation) => {
    rotationIntentRef.current = { value, at: Date.now() };
  }, []);

  // The system's own viewport rotation and the viewport's pixel size,
  // kept current across physical rotations and resizes. The CSS
  // rotation the reading frame needs is the chosen position minus what
  // the system already did: if Android has already turned the webview
  // sideways, the frame needs no CSS rotation at all, and applying the
  // full chosen 90° anyway is what left the text sideways on the real
  // phone even though the option "worked" in a desktop browser.
  const [osAngle, setOsAngle] = useState<number>(() => readOsAngle());
  const [viewSize, setViewSize] = useState(() => ({
    w: window.innerWidth,
    h: window.innerHeight,
  }));
  useEffect(() => {
    const update = () => {
      setOsAngle(readOsAngle());
      setViewSize({ w: window.innerWidth, h: window.innerHeight });
    };
    update();
    window.addEventListener("resize", update);
    window.addEventListener("orientationchange", update);
    const so = window.screen?.orientation;
    so?.addEventListener?.("change", update);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("orientationchange", update);
      so?.removeEventListener?.("change", update);
    };
  }, []);

  // Effective CSS rotation for the reading frame, normalized to
  // -90 / 0 / 90 / 180.
  const cssRotation = ((): number => {
    const n = (((rotation - osAngle) % 360) + 360) % 360;
    return n > 180 ? n - 360 : n;
  })();
  const cssRotationRef = useRef(0);
  useEffect(() => {
    cssRotationRef.current = cssRotation;
  }, [cssRotation]);
  // Whether the reading frame ends up wider than tall — the camera
  // preview picks its shape from this.
  const frameLandscape =
    cssRotation === 90 || cssRotation === -90
      ? viewSize.h > viewSize.w
      : viewSize.w > viewSize.h;

  const [playing, setPlaying] = useState(false);
  const playingRef = useRef(false);
  // Starts hidden: the phone screen shows only the text and the camera.
  // A tap reveals the discreet "Ajustes" button for a few seconds.
  const [showControls, setShowControls] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  // Camera + recording.
  const [cameraOn, setCameraOn] = useState(false);
  const [camError, setCamError] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);
  const recordingRef = useRef(false);
  const [recSeconds, setRecSeconds] = useState(0);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [recordedType, setRecordedType] = useState("video/webm");
  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const facingRef = useRef<"user" | "environment">("user");
  const recStartRef = useRef(0);
  // Length of the take currently waiting on the review screen, kept in a
  // ref so the review heartbeat below can re-report it at any time.
  const takeSecondsRef = useRef(0);
  // The finished take's bytes and its upload to the server. The blob is
  // kept in a ref so a failed upload can be retried from the review
  // screen (or by the panel's save command) without re-recording.
  // `savedTakeId` is the server-side take's id once the upload lands;
  // the ref mirrors it for the command handlers, which run outside
  // React's render cycle. `uploadSeqRef` invalidates a superseded
  // upload (its server copy is deleted as an orphan) so a late success
  // from an older take can never resurrect it.
  const recordedBlobRef = useRef<Blob | null>(null);
  const [takeUpload, setTakeUpload] = useState<
    "idle" | "uploading" | "saved" | "error"
  >("idle");
  const [savedTakeId, setSavedTakeId] = useState<number | null>(null);
  const savedTakeIdRef = useRef<number | null>(null);
  // Two-step discard on the review screen: the first tap on Descartar
  // only opens the warning that discarding deletes the take from the
  // server (Muse) for good; the deletion happens on the second,
  // explicit tap. Nobody loses a take by tapping Descartar just to get
  // back to the reading screen.
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const uploadSeqRef = useRef(0);
  // Set when the computer confirms a take (Salvar) while its upload is
  // still running: when the upload lands it must report "idle", not
  // reopen the Salvar / Descartar decision on the panel.
  const takeConfirmedRef = useRef(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Camera preview position. null = default spot: bottom-right corner of
  // the reading area, below the text and away from the reading guide at
  // the top. Once the presenter drags the preview, it stays exactly where
  // dropped — the spot is remembered on this device (localStorage), so it
  // is still there the next time the teleprompter opens.
  const [previewPos, setPreviewPos] = useState<{ x: number; y: number } | null>(
    () => {
      try {
        const raw = window.localStorage.getItem("tp-preview-pos");
        if (raw) {
          const parsed = JSON.parse(raw) as { x?: unknown; y?: unknown };
          if (typeof parsed.x === "number" && typeof parsed.y === "number") {
            return { x: parsed.x, y: parsed.y };
          }
        }
      } catch {
        // no remembered spot — the preview starts in the bottom corner
      }
      return null;
    },
  );
  const previewRef = useRef<HTMLDivElement | null>(null);
  const previewPosRef = useRef<{ x: number; y: number } | null>(null);

  const persistPreviewPos = useCallback((pos: { x: number; y: number }) => {
    previewPosRef.current = pos;
    try {
      window.localStorage.setItem("tp-preview-pos", JSON.stringify(pos));
    } catch {
      // storage unavailable — the spot lasts for this session only
    }
  }, []);
  // Extra rotation for the camera IMAGE inside the preview, in
  // degrees (0 / 90 / 180 / 270). null = automatic: rotate the video
  // WITH the reading frame's CSS rotation. Counter-rotating against
  // the frame left the presenter upside down on his phone — its
  // camera stream already arrives flipped 180° inside the sideways
  // frame, so frame rotation + video rotation = the half-turn that
  // puts him upright again. A tap on the preview's "Girar imagem"
  // button stores an explicit value here (remembered on this device)
  // for phones whose camera stream is oriented the other way than
  // the automatic guess. The storage key is versioned: a value saved
  // while the automatic rotation was still inverted would keep the
  // image upside down even with the corrected default, so the old
  // key is abandoned and the corrected automatic applies afresh.
  const [camFix, setCamFix] = useState<number | null>(() => {
    try {
      const raw = window.localStorage.getItem("tp-cam-fix-v2");
      if (raw !== null) {
        const n = Number(raw);
        if (n === 0 || n === 90 || n === 180 || n === 270) return n;
      }
    } catch {
      // storage unavailable — the automatic rotation applies
    }
    return null;
  });
  const autoCamRotation = ((cssRotation % 360) + 360) % 360;
  const camRotation = camFix ?? autoCamRotation;
  const cycleCamRotation = useCallback(() => {
    setCamFix((prev) => {
      const next = ((prev ?? autoCamRotation) + 90) % 360;
      try {
        window.localStorage.setItem("tp-cam-fix-v2", String(next));
      } catch {
        // storage unavailable — the choice lasts for this session only
      }
      return next;
    });
  }, [autoCamRotation]);

  const previewDragRef = useRef<{
    pointerId: number;
    startPointerX: number;
    startPointerY: number;
    startX: number;
    startY: number;
    width: number;
    height: number;
    viewWidth: number;
    viewHeight: number;
  } | null>(null);

  // Scroll engine.
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const offsetRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const lastTsRef = useRef<number | null>(null);
  const hideTimerRef = useRef<number | null>(null);
  const wakeLockRef = useRef<{ release: () => void } | null>(null);

  // Editor + file input.
  const [editorOpen, setEditorOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Remote commands. The cursor is a ref, not state: the polling loop reads
  // and advances it without re-rendering or resetting its interval.
  const cmdCursorRef = useRef<number | null>(null);
  const pollInFlightRef = useRef(0);
  const initializedRef = useRef(false);
  const lastScriptRef = useRef("");
  const [sentLog, setSentLog] = useState<
    { id: number; label: string; time: string }[]
  >([]);

  // Script auto-send from the computer: `scriptDirty` marks text typed in
  // the control view that has not been saved to the shared state yet. The
  // ref mirrors the state for the polling loops, which read it inside
  // async ticks where a state closure would be stale.
  const scriptDirtyRef = useRef(false);
  const [scriptDirty, setScriptDirtyState] = useState(false);
  const setScriptDirty = useCallback((value: boolean) => {
    scriptDirtyRef.current = value;
    setScriptDirtyState(value);
  }, []);
  const [lastSentAt, setLastSentAt] = useState<string | null>(null);

  // Control-view mirror preview: whether the computer's own copy of the
  // text is scrolling right now (it starts/pauses with the remote
  // commands, mirroring what the phone does).
  const [ctrlPlaying, setCtrlPlaying] = useState(false);

  // The phone's recording status, mirrored from the shared state: the
  // phone reports "recording" while a take runs and "review" (with the
  // take's length) when a finished take is waiting for a decision, so
  // the control view can offer Salvar / Descartar for it.
  type RecStatus = ApiResponse<typeof api, "getState">["recStatus"];
  const [phoneRecStatus, setPhoneRecStatus] = useState<RecStatus>("idle");
  const [phoneRecSeconds, setPhoneRecSeconds] = useState<number | null>(null);
  // Same two-step discard as the phone's review screen, for the panel's
  // Descartar button: first tap shows the warning, second tap deletes.
  const [panelConfirmDiscard, setPanelConfirmDiscard] = useState(false);
  // "Vídeos salvos": which take's inline player is open, which take is
  // being downloaded, and the download error (if any) shown next to the
  // buttons. Watching and downloading happen INSIDE this page: the old
  // button was a plain link to the stored video's address opened in a
  // new tab, and the server answers that address with a sandbox header
  // that leaves the new tab blank — the video never played there.
  const [watchingTakeId, setWatchingTakeId] = useState<number | null>(null);
  const [downloadingTakeId, setDownloadingTakeId] = useState<number | null>(
    null,
  );
  const [takeDownloadError, setTakeDownloadError] = useState<string | null>(
    null,
  );
  // A pending discard confirmation belongs to the take that was waiting
  // when it opened: once the phone moves on (new recording, decision
  // made), the confirmation closes so it can never hit a newer take.
  useEffect(() => {
    if (phoneRecStatus !== "review" && phoneRecStatus !== "uploadError") {
      setPanelConfirmDiscard(false);
    }
  }, [phoneRecStatus]);

  const stateQuery = useQuery({
    queryKey: ["state"],
    queryFn: () => api.getState({}),
    refetchInterval: 5000,
  });

  // The takes stored on the server, for the control view's list. The
  // phone uploads each take automatically when a recording stops, so
  // this list is where a saved take can be watched or downloaded.
  const takesQuery = useQuery({
    queryKey: ["takes"],
    queryFn: () => api.listTakes({}),
    refetchInterval: 5000,
    enabled: view === "controle",
  });

  const showError = useCallback((error: unknown) => {
    setNotice(
      error instanceof Error ? error.message : "Algo deu errado. Tente de novo.",
    );
  }, []);

  const updateScriptMut = useMutation({
    mutationFn: async (text: string) => await api.updateScript({ script: text }),
    onError: showError,
    onSuccess: () => {
      setLastSentAt(
        new Date().toLocaleTimeString("pt-BR", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }),
      );
    },
  });
  const updateSettingsMut = useMutation({
    mutationFn: async (s: {
      speed: number;
      fontSize: number;
      mirror: boolean;
      rotation: Rotation;
    }) => await api.updateSettings(s),
    onError: showError,
  });
  const deleteTakeMut = useMutation({
    mutationFn: async (id: number) => await api.deleteTake({ id }),
    onError: showError,
  });

  // Downloads one saved take without leaving the page: fetch the video
  // into memory, then hand the browser a temporary object URL with a
  // download filename. (Opening the stored address in a new tab showed
  // a blank page — see the note by `watchingTakeId` above.)
  const downloadTake = useCallback(
    async (take: { id: number; url: string; mimeType: string }) => {
      setDownloadingTakeId(take.id);
      setTakeDownloadError(null);
      try {
        const response = await fetch(take.url);
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        const blob = await response.blob();
        const ext = take.mimeType.includes("webm") ? "webm" : "mp4";
        const objectUrl = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = objectUrl;
        link.download = `take-${take.id}.${ext}`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(objectUrl), 10_000);
      } catch {
        setTakeDownloadError(
          "Não consegui baixar esse vídeo agora. Confira a conexão e tente de novo.",
        );
      } finally {
        setDownloadingTakeId(null);
      }
    },
    [],
  );
  const sendCommandMut = useMutation({
    mutationFn: async (args: {
      type: Command["type"];
      speed?: number;
      fontSize?: number;
      mirror?: boolean;
      rotation?: Rotation;
    }) => await api.sendCommand(args),
    onError: showError,
    onSuccess: (data, args) => {
      setSentLog((prev) =>
        [
          {
            id: data.id,
            label: COMMAND_LABELS[args.type],
            time: new Date().toLocaleTimeString("pt-BR", {
              hour: "2-digit",
              minute: "2-digit",
              second: "2-digit",
            }),
          },
          ...prev,
        ].slice(0, 5),
      );
    },
  });

  // The phone reports its recording status so the computer panel knows
  // when a take is waiting for a Salvar / Descartar decision. This report
  // is the ONLY way the panel learns a take finished, so it is not
  // fire-and-forget: each report retries a few times on its own, and
  // while a take sits on the review screen the phone keeps re-sending
  // the "review" report every couple of seconds (see the heartbeat
  // effect further down). A single lost request — the webview busy
  // finalizing the video, a network hiccup at the exact moment the take
  // ends — can no longer leave the computer panel without the
  // Salvar / Descartar buttons, which is exactly the failure the user
  // hit. `reportSeqRef` stops a retrying older report from overwriting
  // a newer status.
  const reportSeqRef = useRef(0);
  const reportRecording = useCallback((status: RecStatus, seconds?: number) => {
    setPhoneRecStatus(status);
    setPhoneRecSeconds(status === "review" ? (seconds ?? null) : null);
    const seq = ++reportSeqRef.current;
    void (async () => {
      for (let attempt = 0; attempt < 5; attempt++) {
        if (reportSeqRef.current !== seq) return;
        try {
          await api.reportRecording({ status, seconds });
          return;
        } catch {
          // wait a moment and try again; the review-screen heartbeat
          // below is the backstop if every attempt here fails
          await new Promise((resolve) => window.setTimeout(resolve, 1200));
        }
      }
    })();
  }, []);

  // ---- initial load + external script sync -------------------------------
  useEffect(() => {
    const data = stateQuery.data;
    if (!data) return;
    setPhoneRecStatus(data.recStatus);
    setPhoneRecSeconds(data.recSeconds);
    if (!initializedRef.current) {
      initializedRef.current = true;
      setScript(data.script);
      lastScriptRef.current = data.script;
      setSpeed(data.speed);
      speedRef.current = data.speed;
      setFontSize(data.fontSize);
      setMirror(data.mirror);
      applyRotation(data.rotation);
      cmdCursorRef.current = data.lastCommandId;
      return;
    }
    // Someone else (the control view, Muse) replaced the script.
    if (data.script !== lastScriptRef.current) {
      lastScriptRef.current = data.script;
      setScript(data.script);
    }
  }, [stateQuery.data]);

  // ---- scroll engine ------------------------------------------------------
  const applyOffset = useCallback(() => {
    if (contentRef.current) {
      contentRef.current.style.transform = `translateY(${offsetRef.current}px)`;
    }
  }, []);

  const startOffset = useCallback(() => {
    const vp = viewportRef.current;
    // The first line starts right at the reading guide, near the top of
    // the screen and just under the camera — not in the middle, where the
    // eyes visibly drop to follow the text.
    return vp ? Math.round(vp.clientHeight * READING_GUIDE_FRACTION) : 60;
  }, []);

  const resetScroll = useCallback(() => {
    offsetRef.current = startOffset();
    applyOffset();
  }, [applyOffset, startOffset]);

  const pauseScroll = useCallback(() => {
    playingRef.current = false;
    setPlaying(false);
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    lastTsRef.current = null;
  }, []);

  const startScroll = useCallback(() => {
    if (playingRef.current) return;
    playingRef.current = true;
    setPlaying(true);
    lastTsRef.current = null;
    const step = (ts: number) => {
      if (!playingRef.current) return;
      if (lastTsRef.current === null) lastTsRef.current = ts;
      const dt = Math.min((ts - lastTsRef.current) / 1000, 0.1);
      lastTsRef.current = ts;
      offsetRef.current -= speedRef.current * dt;
      const vp = viewportRef.current;
      const ct = contentRef.current;
      if (vp && ct) {
        // Stop when the last lines reach the guide at the top of the
        // screen, so the presenter is still looking at the camera at the
        // end.
        const min = Math.min(
          startOffset(),
          -(ct.scrollHeight - vp.clientHeight * 0.12),
        );
        if (offsetRef.current <= min) {
          offsetRef.current = min;
          applyOffset();
          pauseScroll();
          setShowControls(true);
          return;
        }
      }
      applyOffset();
      rafRef.current = window.requestAnimationFrame(step);
    };
    rafRef.current = window.requestAnimationFrame(step);
  }, [applyOffset, pauseScroll, startOffset]);

  // ---- control-view mirror preview --------------------------------------
  // The computer also shows the script, scrolling with the same speed and
  // font size as the phone, so the person at the computer can follow the
  // reading while the phone records. It runs on its own refs (the reading
  // view's engine belongs to the phone layout) and starts/pauses together
  // with the remote commands sent from this view.
  const ctrlViewportRef = useRef<HTMLDivElement | null>(null);
  const ctrlContentRef = useRef<HTMLDivElement | null>(null);
  const ctrlOffsetRef = useRef(0);
  const ctrlRafRef = useRef<number | null>(null);
  const ctrlLastTsRef = useRef<number | null>(null);
  const ctrlPlayingRef = useRef(false);

  const ctrlApplyOffset = useCallback(() => {
    if (ctrlContentRef.current) {
      ctrlContentRef.current.style.transform = `translateY(${ctrlOffsetRef.current}px)`;
    }
  }, []);

  const ctrlStartOffset = useCallback(() => {
    const vp = ctrlViewportRef.current;
    return vp ? Math.round(vp.clientHeight * READING_GUIDE_FRACTION) : 24;
  }, []);

  const ctrlResetScroll = useCallback(() => {
    ctrlOffsetRef.current = ctrlStartOffset();
    ctrlApplyOffset();
  }, [ctrlApplyOffset, ctrlStartOffset]);

  const ctrlPauseScroll = useCallback(() => {
    ctrlPlayingRef.current = false;
    setCtrlPlaying(false);
    if (ctrlRafRef.current !== null) {
      window.cancelAnimationFrame(ctrlRafRef.current);
      ctrlRafRef.current = null;
    }
    ctrlLastTsRef.current = null;
  }, []);

  const ctrlStartScroll = useCallback(() => {
    if (ctrlPlayingRef.current) return;
    ctrlPlayingRef.current = true;
    setCtrlPlaying(true);
    ctrlLastTsRef.current = null;
    const step = (ts: number) => {
      if (!ctrlPlayingRef.current) return;
      if (ctrlLastTsRef.current === null) ctrlLastTsRef.current = ts;
      const dt = Math.min((ts - ctrlLastTsRef.current) / 1000, 0.1);
      ctrlLastTsRef.current = ts;
      ctrlOffsetRef.current -= speedRef.current * dt;
      const vp = ctrlViewportRef.current;
      const ct = ctrlContentRef.current;
      if (vp && ct) {
        const min = Math.min(
          ctrlStartOffset(),
          -(ct.scrollHeight - vp.clientHeight * 0.12),
        );
        if (ctrlOffsetRef.current <= min) {
          ctrlOffsetRef.current = min;
          ctrlApplyOffset();
          ctrlPauseScroll();
          return;
        }
      }
      ctrlApplyOffset();
      ctrlRafRef.current = window.requestAnimationFrame(step);
    };
    ctrlRafRef.current = window.requestAnimationFrame(step);
  }, [ctrlApplyOffset, ctrlPauseScroll, ctrlStartOffset]);

  // Entering the control view starts its preview at the top; leaving it
  // stops the preview scroll so it never runs hidden.
  useEffect(() => {
    if (view === "controle") {
      ctrlResetScroll();
    } else {
      ctrlPauseScroll();
    }
  }, [view, ctrlResetScroll, ctrlPauseScroll]);

  // ---- shared-state sync (the script) -------------------------------------
  // The script typed on the computer reaches the phone through this loop,
  // NOT through React Query: its refetchInterval pauses while the webview
  // is unfocused and backs off after failures, so a script saved on the
  // computer could sit on the server indefinitely without the phone ever
  // showing it — the bug the user hit. This loop polls `getState` every
  // ~1 s with a plain interval (the same pattern as the command loop), and
  // a failed poll just waits for the next tick.
  useEffect(() => {
    if (view !== "leitura" && view !== "controle") return;
    let cancelled = false;
    const tick = async () => {
      try {
        const data = await api.getState({});
        if (cancelled) return;
        // The recording status rides along on the same poll: the control
        // view learns within ~1 s that a take finished on the phone and
        // is waiting for Salvar / Descartar.
        setPhoneRecStatus(data.recStatus);
        setPhoneRecSeconds(data.recSeconds);
        // The orientation rides along on the same poll: flipping the
        // phone upright/sideways on one device shows up on the other
        // within ~1 s, no command needed. But a position picked a
        // moment ago on either device wins over the server's copy
        // until its own save lands — without this guard, a pick whose
        // save had not reached the server yet (or, before the fix,
        // was never saved at all when picked on the computer) was
        // reverted by this very poll within a second.
        if (data.rotation !== rotationRef.current) {
          const intent = rotationIntentRef.current;
          const holding =
            intent !== null &&
            intent.value === rotationRef.current &&
            Date.now() - intent.at < 6000;
          if (!holding) applyRotation(data.rotation);
        }
        if (data.script === lastScriptRef.current) return;
        // Never overwrite text the person is still typing on the computer.
        if (view === "controle" && scriptDirtyRef.current) return;
        lastScriptRef.current = data.script;
        setScript(data.script);
        if (view === "controle") ctrlResetScroll();
      } catch {
        // a failed poll is retried by the next tick, ~1 s later
      }
    };
    void tick();
    const interval = window.setInterval(() => void tick(), 1000);
    const onVisible = () => {
      if (document.visibilityState === "visible") void tick();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      cancelled = true;
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [view, ctrlResetScroll]);

  // Reset to the top whenever the script changes or we return to reading.
  // A rotation change also restarts at the top: the frame's height is
  // different sideways, so an offset from the other orientation would
  // land mid-text.
  useEffect(() => {
    if (view === "leitura") resetScroll();
  }, [view, script, rotation, cssRotation, resetScroll]);

  // ---- discreet on-screen controls -----------------------------------------
  // The phone screen stays clean — text and camera only. A tap reveals the
  // "Ajustes" button for a few seconds; the moment the scroll or a
  // recording starts, every control disappears again.
  const poke = useCallback(() => {
    setShowControls(true);
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
    hideTimerRef.current = window.setTimeout(() => {
      setShowControls(false);
    }, 4000);
  }, []);

  useEffect(() => {
    if (playing || recording) {
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
        hideTimerRef.current = null;
      }
      setShowControls(false);
      setSettingsOpen(false);
    }
  }, [playing, recording]);

  // ---- wake lock while reading/recording ----------------------------------
  useEffect(() => {
    const nav = navigator as Navigator & {
      wakeLock?: { request: (type: string) => Promise<{ release: () => void }> };
    };
    if ((playing || recording) && nav.wakeLock) {
      nav.wakeLock
        .request("screen")
        .then((lock) => {
          wakeLockRef.current = lock;
        })
        .catch(() => undefined);
    } else if (wakeLockRef.current) {
      void wakeLockRef.current.release();
      wakeLockRef.current = null;
    }
  }, [playing, recording]);

  // ---- camera ---------------------------------------------------------------
  const startCamera = useCallback(async (): Promise<boolean> => {
    if (streamRef.current) {
      setCameraOn(true);
      return true;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setCamError(
        "A câmera não está disponível nesta página. Abra o teleprompter dentro do Muse ou por um link seguro (https).",
      );
      return false;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: facingRef.current },
        audio: true,
      });
      streamRef.current = stream;
      setCameraOn(true);
      setCamError(null);
      return true;
    } catch {
      setCamError(
        "Não consegui ligar a câmera. Verifique a permissão de câmera e microfone do navegador e tente de novo.",
      );
      return false;
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (recorderRef.current && recordingRef.current) {
      try {
        recorderRef.current.stop();
      } catch {
        // already inactive — the state flags below still have to flip
      }
      recordingRef.current = false;
      setRecording(false);
    }
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setCameraOn(false);
  }, []);

  useEffect(() => {
    if (cameraOn && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [cameraOn]);

  // ---- camera preview dragging -------------------------------------------
  // The preview is a floating window over the reading area. It starts in
  // the bottom-right corner so it never covers the reading guide at the
  // top; a pointer down on it (finger or mouse) drags it anywhere inside
  // the reading area, clamped to the edges.
  const clampPreviewPos = useCallback(
    (x: number, y: number, width: number, height: number) => {
      const vp = viewportRef.current;
      const maxX = vp ? Math.max(0, vp.clientWidth - width) : x;
      const maxY = vp ? Math.max(0, vp.clientHeight - height) : y;
      return {
        x: Math.min(Math.max(0, x), maxX),
        y: Math.min(Math.max(0, y), maxY),
      };
    },
    [],
  );

  // Keep a dropped preview inside the screen if the viewport changes size
  // (rotation, shell resize), so it never ends up half off-screen.
  useEffect(() => {
    const onResize = () => {
      const el = previewRef.current;
      if (!el) return;
      setPreviewPos((pos) =>
        pos
          ? clampPreviewPos(pos.x, pos.y, el.offsetWidth, el.offsetHeight)
          : pos,
      );
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [clampPreviewPos]);

  // Flipping between upright and sideways swaps the frame's width and
  // height, which does not fire a window resize: re-clamp the preview
  // spot explicitly so it stays fully on screen in the new orientation.
  useEffect(() => {
    const el = previewRef.current;
    if (!el) return;
    setPreviewPos((pos) =>
      pos
        ? clampPreviewPos(pos.x, pos.y, el.offsetWidth, el.offsetHeight)
        : pos,
    );
  }, [rotation, cssRotation, clampPreviewPos]);

  const onPreviewPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    // Keep the tap from reaching the reading area, which would toggle the
    // on-screen controls while the presenter is just moving the preview.
    event.stopPropagation();
    const el = previewRef.current;
    const vp = viewportRef.current;
    if (!el || !vp) return;
    // Positions are tracked in the reading frame's own layout coordinates
    // (offsetLeft/offsetTop, clientWidth/clientHeight), which the CSS
    // rotation does not change — getBoundingClientRect would report
    // physical screen coordinates and break the drag while sideways.
    previewDragRef.current = {
      pointerId: event.pointerId,
      startPointerX: event.clientX,
      startPointerY: event.clientY,
      startX: el.offsetLeft,
      startY: el.offsetTop,
      width: el.offsetWidth,
      height: el.offsetHeight,
      viewWidth: vp.clientWidth,
      viewHeight: vp.clientHeight,
    };
    setPreviewPos({ x: el.offsetLeft, y: el.offsetTop });
    previewPosRef.current = { x: el.offsetLeft, y: el.offsetTop };
    try {
      el.setPointerCapture(event.pointerId);
    } catch {
      // capture is a nicety; move/up on the element still work without it
    }
  };

  const onPreviewPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = previewDragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    // Pointer movement arrives in physical screen coordinates; while
    // the frame is rotated, translate it into the frame's own axes so
    // the preview follows the finger as seen on the turned screen.
    const rawDx = event.clientX - drag.startPointerX;
    const rawDy = event.clientY - drag.startPointerY;
    // The frame's effective CSS rotation (chosen position minus the
    // system's own rotation) is what maps screen movement into the
    // frame's axes.
    const rot = cssRotationRef.current;
    const dx =
      rot === 90 ? rawDy : rot === -90 ? -rawDy : rot === 180 ? -rawDx : rawDx;
    const dy =
      rot === 90 ? -rawDx : rot === -90 ? rawDx : rot === 180 ? -rawDy : rawDy;
    const maxX = Math.max(0, drag.viewWidth - drag.width);
    const maxY = Math.max(0, drag.viewHeight - drag.height);
    const next = {
      x: Math.min(Math.max(0, drag.startX + dx), maxX),
      y: Math.min(Math.max(0, drag.startY + dy), maxY),
    };
    previewPosRef.current = next;
    setPreviewPos(next);
  };

  const endPreviewDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (previewDragRef.current?.pointerId === event.pointerId) {
      previewDragRef.current = null;
      // Remember the spot on this device: the preview reopens right here.
      const pos = previewPosRef.current;
      if (pos) persistPreviewPos(pos);
    }
  };

  // Arrow keys nudge the preview when it has focus, for anyone positioning
  // it from a keyboard instead of dragging.
  const onPreviewKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 32 : 8;
    const deltas: Record<string, { dx: number; dy: number }> = {
      ArrowLeft: { dx: -step, dy: 0 },
      ArrowRight: { dx: step, dy: 0 },
      ArrowUp: { dx: 0, dy: -step },
      ArrowDown: { dx: 0, dy: step },
    };
    const delta = deltas[event.key];
    const el = previewRef.current;
    if (!delta || !el) return;
    event.preventDefault();
    // Layout coordinates, like the drag: correct in both orientations.
    const base = previewPos ?? { x: el.offsetLeft, y: el.offsetTop };
    const next = clampPreviewPos(
      base.x + delta.dx,
      base.y + delta.dy,
      el.offsetWidth,
      el.offsetHeight,
    );
    setPreviewPos(next);
    persistPreviewPos(next);
  };

  const switchCamera = useCallback(async () => {
    facingRef.current = facingRef.current === "user" ? "environment" : "user";
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      setCameraOn(false);
      await startCamera();
    }
  }, [startCamera]);

  // ---- take upload (the real save) ------------------------------------------
  // The moment a recording stops, its video is uploaded to the server:
  // that upload is what "saved" means now. It retries a few times on
  // its own; if every attempt fails, the take stays in this phone's
  // memory, the review screen says so plainly, and both the review
  // screen and the computer panel offer a retry — nothing is silently
  // lost the way the old download-only save lost takes.
  const uploadTakeNow = useCallback(
    async (blob: Blob, seconds: number, type: string) => {
      const seq = ++uploadSeqRef.current;
      setTakeUpload("uploading");
      reportRecording("uploading", seconds);
      for (let attempt = 0; attempt < 4; attempt++) {
        if (uploadSeqRef.current !== seq) return;
        try {
          const { dataBase64 } = await fileToBase64(blob);
          if (uploadSeqRef.current !== seq) return;
          const result = await api.uploadTake({
            dataBase64,
            mimeType: type,
            seconds,
          });
          if (uploadSeqRef.current !== seq) {
            // A newer take (or a discard) superseded this one while it
            // was uploading: remove the orphaned server copy.
            void api.deleteTake({ id: result.id }).catch(() => undefined);
            return;
          }
          savedTakeIdRef.current = result.id;
          setSavedTakeId(result.id);
          if (takeConfirmedRef.current) {
            // Already confirmed from the computer while it uploaded:
            // the take is stored, nothing is waiting for a decision.
            recordedBlobRef.current = null;
            setTakeUpload("idle");
            reportRecording("idle");
          } else {
            setTakeUpload("saved");
            reportRecording("review", seconds);
          }
          return;
        } catch {
          await new Promise((resolve) => window.setTimeout(resolve, 2000));
        }
      }
      if (uploadSeqRef.current !== seq) return;
      setTakeUpload("error");
      reportRecording("uploadError", seconds);
    },
    [reportRecording],
  );

  const retryUpload = useCallback(() => {
    const blob = recordedBlobRef.current;
    if (blob) void uploadTakeNow(blob, takeSecondsRef.current, recordedType);
  }, [uploadTakeNow, recordedType]);

  // ---- recording -------------------------------------------------------------
  const startRecording = useCallback(async () => {
    if (recordingRef.current) return;
    if (!streamRef.current) {
      const ok = await startCamera();
      if (!ok) return;
    }
    const stream = streamRef.current;
    if (!stream) return;
    chunksRef.current = [];
    const mime = ["video/mp4", "video/webm;codecs=vp9", "video/webm"].find(
      (candidate) => {
        try {
          return MediaRecorder.isTypeSupported(candidate);
        } catch {
          return false;
        }
      },
    );
    try {
      const recorder = mime
        ? new MediaRecorder(stream, { mimeType: mime })
        : new MediaRecorder(stream);
      recorderRef.current = recorder;
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };
      recorder.onstop = () => {
        const type = recorder.mimeType || "video/webm";
        const blob = new Blob(chunksRef.current, { type });
        const seconds = Math.max(
          0,
          Math.floor((Date.now() - recStartRef.current) / 1000),
        );
        if (blob.size === 0) {
          // Nothing was captured — there is no take to decide about.
          reportRecording("idle");
          return;
        }
        recordedBlobRef.current = blob;
        savedTakeIdRef.current = null;
        setSavedTakeId(null);
        takeConfirmedRef.current = false;
        setConfirmDiscard(false);
        const url = URL.createObjectURL(blob);
        setRecordedUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return url;
        });
        setRecordedType(type);
        takeSecondsRef.current = seconds;
        setView("revisao");
        // Save the take for real, right now: upload it to the server.
        // The review screen shows the upload's progress, and the
        // computer panel offers Salvar / Descartar once it has landed.
        void uploadTakeNow(blob, seconds, type);
      };
      recorder.start(250);
      recordingRef.current = true;
      setRecording(true);
      setRecSeconds(0);
      recStartRef.current = Date.now();
      reportRecording("recording");
      // One click does both: starting the recording also starts the
      // teleprompter scroll, exactly as if "Começar" had been tapped.
      // Without this the presenter had to start recording and then
      // separately start the scroll.
      startScroll();
    } catch {
      setCamError("Não consegui iniciar a gravação neste navegador.");
    }
  }, [startCamera, startScroll, reportRecording, uploadTakeNow]);

  const stopRecording = useCallback(() => {
    if (recorderRef.current && recordingRef.current) {
      try {
        recorderRef.current.stop();
      } catch {
        // already inactive — the state flags below still have to flip
      }
    }
    recordingRef.current = false;
    setRecording(false);
    pauseScroll();
  }, [pauseScroll]);

  useEffect(() => {
    if (!recording) return;
    const timer = window.setInterval(() => {
      setRecSeconds(Math.floor((Date.now() - recStartRef.current) / 1000));
    }, 500);
    return () => window.clearInterval(timer);
  }, [recording]);

  // Review heartbeat: while a finished take waits on this phone's review
  // screen, re-send the "review" report every couple of seconds. The
  // computer panel shows Salvar / Descartar from this report alone, so
  // even if the first report was lost the buttons still appear on the
  // computer within seconds — nobody has to touch the phone. The
  // heartbeat stops the moment the take is saved or discarded, because
  // both paths leave the review screen.
  useEffect(() => {
    if (view !== "revisao" || takeUpload !== "saved") return;
    const interval = window.setInterval(() => {
      reportRecording("review", takeSecondsRef.current);
    }, 2500);
    return () => window.clearInterval(interval);
  }, [view, takeUpload, reportRecording]);

  // ---- remote commands ---------------------------------------------------------
  const applyCommandRef = useRef<(cmd: Command) => void>(() => undefined);
  applyCommandRef.current = (cmd: Command) => {
    if (cmd.speed !== null) {
      setSpeed(cmd.speed);
      speedRef.current = cmd.speed;
    }
    if (cmd.fontSize !== null) setFontSize(cmd.fontSize);
    if (cmd.mirror !== null) setMirror(cmd.mirror);
    if (cmd.rotation !== null) {
      noteRotationIntent(cmd.rotation);
      applyRotation(cmd.rotation);
    }
    switch (cmd.type) {
      case "start":
        startScroll();
        break;
      case "pause":
        pauseScroll();
        break;
      case "restart":
        resetScroll();
        break;
      case "settings":
        break;
      case "cameraOn":
        void startCamera();
        break;
      case "cameraOff":
        stopCamera();
        break;
      case "recordStart":
        void startRecording();
        break;
      case "recordStop":
        stopRecording();
        break;
      case "discardTake":
        // The computer decided: throw the waiting take away and go
        // back to the reading screen, phone untouched in its position.
        discardRecording();
        break;
      case "saveTake":
        saveTakeFromRemote();
        break;
    }
  };

  // Command polling is a hand-rolled interval, NOT a React Query
  // refetchInterval. React Query pauses interval refetches while the
  // webview is unfocused and retries failed polls with exponential
  // backoff; during a recording (camera and encoder busy, page throttled)
  // that stretched one "Parar gravação" command to ~15 s before the phone
  // obeyed. This loop ticks every 600 ms regardless of focus, skips a tick
  // while the previous poll is still in flight (unless it has hung for
  // over 5 s), and a failed poll just waits for the next tick — no
  // backoff — so a stop command lands within about a second. The loop
  // also runs on the review screen ("revisao"): that is where the
  // saveTake / discardTake decision commands have to land.
  useEffect(() => {
    if (view !== "leitura" && view !== "revisao") return;
    let cancelled = false;
    const tick = async () => {
      const cursor = cmdCursorRef.current;
      if (cursor === null) return;
      const now = Date.now();
      if (pollInFlightRef.current > 0 && now - pollInFlightRef.current < 5000) {
        return;
      }
      pollInFlightRef.current = now;
      try {
        const data = await api.pollCommands({ afterId: cursor });
        if (cancelled) return;
        let max = cursor;
        for (const cmd of data.commands) {
          applyCommandRef.current(cmd);
          if (cmd.id > max) max = cmd.id;
        }
        cmdCursorRef.current = max;
      } catch {
        // a failed poll is retried by the next tick, ~600 ms later
      } finally {
        if (pollInFlightRef.current === now) pollInFlightRef.current = 0;
      }
    };
    void tick();
    const interval = window.setInterval(() => void tick(), 600);
    const onVisible = () => {
      if (document.visibilityState === "visible") void tick();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      cancelled = true;
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [view]);

  // ---- local edits ----------------------------------------------------------------
  const changeSpeed = (value: number) => {
    setSpeed(value);
    speedRef.current = value;
    updateSettingsMut.mutate({ speed: value, fontSize, mirror, rotation });
  };
  const changeFontSize = (value: number) => {
    setFontSize(value);
    updateSettingsMut.mutate({ speed, fontSize: value, mirror, rotation });
  };
  const changeMirror = (value: boolean) => {
    setMirror(value);
    updateSettingsMut.mutate({ speed, fontSize, mirror: value, rotation });
  };
  const changeRotation = (value: Rotation) => {
    noteRotationIntent(value);
    applyRotation(value);
    updateSettingsMut.mutate({ speed, fontSize, mirror, rotation: value });
  };

  const saveScript = (raw: string) => {
    const cleaned = cleanScript(raw);
    setScript(cleaned);
    lastScriptRef.current = cleaned;
    setScriptDirty(false);
    updateScriptMut.mutate(cleaned);
  };

  // Typing on the computer sends the script to the phone on its own:
  // about a second after the last keystroke, the text is saved to the
  // shared state and the phone's sync loop picks it up within ~1 s. The
  // local text is left exactly as typed (only the saved copy is cleaned),
  // so auto-saving never moves the cursor mid-sentence.
  useEffect(() => {
    if (view !== "controle" || !scriptDirty) return;
    const timer = window.setTimeout(() => {
      const cleaned = cleanScript(script);
      setScriptDirty(false);
      if (cleaned !== lastScriptRef.current) {
        lastScriptRef.current = cleaned;
        updateScriptMut.mutate(cleaned);
      }
    }, 1200);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [script, view, scriptDirty]);

  const openEditor = () => {
    setDraft(script);
    setEditorOpen(true);
  };

  const tryPaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setDraft(text);
        return;
      }
      setNotice("Nada foi copiado ainda. Toque e segure no campo e escolha Colar.");
    } catch {
      setNotice(
        "O navegador bloqueou a colagem automática. Toque e segure no campo de texto e escolha Colar.",
      );
    }
  };

  const onFilePicked = (file: File | undefined) => {
    if (!file) return;
    void file.text().then((text) => {
      saveScript(text);
      setSettingsOpen(false);
    });
  };

  const toggleFullscreen = () => {
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => undefined);
    } else {
      void document.documentElement.requestFullscreen().catch(() => undefined);
    }
  };

  // Throws the waiting take away for real: invalidates any in-flight
  // upload and deletes the stored server copy, if the upload already
  // landed. Used by both Descartar paths (review screen and remote).
  const clearTake = useCallback(() => {
    uploadSeqRef.current++;
    takeConfirmedRef.current = false;
    const id = savedTakeIdRef.current;
    savedTakeIdRef.current = null;
    setSavedTakeId(null);
    if (id !== null) {
      void api.deleteTake({ id }).catch(() => undefined);
    }
    recordedBlobRef.current = null;
    setTakeUpload("idle");
  }, []);

  const discardRecording = () => {
    clearTake();
    setConfirmDiscard(false);
    if (recordedUrl) URL.revokeObjectURL(recordedUrl);
    setRecordedUrl(null);
    setView("leitura");
    reportRecording("idle");
  };

  // "Voltar / Gravar de novo": leave the review screen and go back to
  // the reading screen WITHOUT deleting anything. The take is already
  // stored on the server (or still uploading to it — the upload keeps
  // running and lands on its own), so this just confirms it: only the
  // phone's local preview copy is released, and the stored take stays
  // listed in the computer panel. The id is forgotten WITHOUT deleting.
  // If the upload is still running it keeps going (uploadTakeNow
  // checks takeConfirmedRef when it lands); the blob ref is only
  // dropped once there is nothing left to retry.
  //
  // This is the ONLY way back that keeps the take — and it is the
  // review screen's big primary button. The old "Gravar de novo"
  // called clearTake() and silently deleted the stored take from the
  // server, exactly like Descartar: the presenter lost good takes
  // without ever being told that going back would erase them.
  const backToReadingKeepTake = () => {
    takeConfirmedRef.current = true;
    savedTakeIdRef.current = null;
    setSavedTakeId(null);
    if (takeUpload !== "uploading") recordedBlobRef.current = null;
    setTakeUpload("idle");
    setConfirmDiscard(false);
    if (recordedUrl) URL.revokeObjectURL(recordedUrl);
    setRecordedUrl(null);
    setView("leitura");
    resetScroll();
    reportRecording("idle");
  };

  const recordAgain = () => {
    if (takeUpload === "error") {
      // The take exists only in this phone's memory: leaving the
      // review screen now would lose it for real. Retry the upload
      // instead of pretending the take is saved somewhere.
      retryUpload();
      return;
    }
    backToReadingKeepTake();
  };

  // Remote "Salvar vídeo" from the computer: the same keep-the-take
  // return to the reading screen as the review screen's own "Gravar
  // de novo" button. If the upload FAILED, saving must not pretend
  // otherwise: the phone stays on the review screen and retries the
  // upload instead. The presenter never touches the phone, so it
  // never leaves its position.
  const saveTakeFromRemote = () => {
    if (takeUpload === "error") {
      retryUpload();
      return;
    }
    if (!recordedUrl && savedTakeIdRef.current === null) {
      reportRecording("idle");
      return;
    }
    backToReadingKeepTake();
  };

  const sendRemote = (type: Command["type"], withSettings = false) => {
    sendCommandMut.mutate(
      withSettings ? { type, speed, fontSize, mirror, rotation } : { type },
    );
    // The computer's own preview follows along with the phone: Começar
    // and Iniciar gravação roll it, Pausar and Parar gravação stop it,
    // Voltar ao início rewinds it.
    if (type === "start" || type === "recordStart") ctrlStartScroll();
    else if (type === "pause" || type === "recordStop") ctrlPauseScroll();
    else if (type === "restart") ctrlResetScroll();
  };

  // ---- phone position (upright / sideways) --------------------------------
  // The same three-way picker appears on the phone's settings sheet and
  // in the computer panel: Em pé (upright) or Deitado with the camera
  // ending up on the left or on the right once the phone is turned.
  const rotationOptions: { value: Rotation; label: string }[] = [
    { value: 0, label: "Em pé" },
    { value: 90, label: "Deitado — câmera à esquerda" },
    { value: -90, label: "Deitado — câmera à direita" },
  ];
  const rotationPicker = (onPick: (value: Rotation) => void) => (
    <div
      className="flex flex-wrap gap-1.5"
      role="radiogroup"
      aria-label="Posição do celular"
    >
      {rotationOptions.map((option) => {
        const active = rotation === option.value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onPick(option.value)}
            className="min-h-9 rounded-lg border px-3 text-sm font-semibold"
            style={
              active
                ? {
                    background: "var(--accent)",
                    color: "var(--on-accent)",
                    borderColor: "var(--accent)",
                  }
                : {
                    borderColor: "var(--border)",
                    background: "var(--surface)",
                    color: "var(--text)",
                  }
            }
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );

  // ---- role chooser ---------------------------------------------------------------------
  if (view === "inicio") {
    const roleButton = (
      role: Role,
      title: string,
      description: string,
    ) => (
      <button
        key={role}
        type="button"
        onClick={() => chooseRole(role)}
        className="flex min-h-24 w-full flex-col items-start gap-1 rounded-2xl border-2 p-4 text-left"
        style={{
          borderColor:
            recommendedRole === role ? "var(--accent)" : "var(--border)",
          background: "var(--surface)",
          color: "var(--text)",
        }}
      >
        <span className="text-lg font-bold">{title}</span>
        <span className="text-sm" style={{ color: "var(--dim)" }}>
          {description}
        </span>
        {recommendedRole === role && (
          <span
            className="mt-1 rounded-md px-2 py-0.5 text-xs font-bold"
            style={{ background: "var(--accent)", color: "var(--on-accent)" }}
          >
            Recomendado para este aparelho
          </span>
        )}
      </button>
    );
    return (
      <div
        className="flex flex-col overflow-y-auto"
        style={{ background: "var(--bg)", color: "var(--text)", height: "100dvh" }}
      >
        <div className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center gap-5 px-4 py-6 pb-safe">
          <h1 className="text-2xl font-bold">
            Quem é este aparelho?
          </h1>
          <p className="text-base" style={{ color: "var(--dim)" }}>
            O <strong style={{ color: "var(--text)" }}>computador controla o celular</strong>:
            o celular só mostra o texto e grava; quem manda é o computador.
            Escolha o papel deste aparelho — ele fica lembrado aqui.
          </p>
          {roleButton(
            "leitura",
            "Sou o celular",
            "Mostra o texto rolando em letras grandes e grava com a câmera. Fica na sua frente, em pé ou deitado, sem você precisar tocar nele.",
          )}
          {roleButton(
            "controle",
            "Sou o computador",
            "Painel de controle: começar, pausar, voltar ao início, ligar a câmera e gravar — o celular obedece em cerca de um segundo.",
          )}
        </div>
      </div>
    );
  }

  // ---- review view -------------------------------------------------------------------
  if (view === "revisao" && recordedUrl) {
    const ext = recordedType.includes("mp4") ? "mp4" : "webm";
    return (
      <div
        className="fixed inset-0 overflow-hidden"
        style={{ background: "var(--bg)", color: "var(--text)" }}
      >
        {/* The review screen follows the reading screen's rotation: the
            phone is still lying on its side when the take ends. */}
        <div style={frameStyleFor(cssRotation, viewSize.w, viewSize.h)}>
          <div className="flex h-full w-full flex-col">
            <div className="flex min-h-0 flex-1 items-center justify-center overflow-hidden bg-black">
              <video
                src={recordedUrl}
                controls
                playsInline
                className="h-full w-full object-contain"
                aria-label="Vídeo gravado"
              />
            </div>
            <div
              className="flex shrink-0 flex-col gap-2 overflow-y-auto px-4 py-4"
              style={{ maxHeight: "62%" }}
            >
              {takeUpload === "uploading" && (
                <p
                  className="text-center text-sm font-semibold"
                  role="status"
                >
                  Enviando o vídeo para o Muse… não feche esta tela ainda.
                </p>
              )}
              {takeUpload === "saved" && (
                <p
                  className="text-center text-sm font-semibold"
                  role="status"
                  style={{ color: "#3fb68b" }}
                >
                  ✓ Vídeo salvo no Muse
                  {savedTakeId !== null ? ` (take nº ${savedTakeId})` : ""} —
                  já está guardado, não precisa mandar nada.
                </p>
              )}
              {takeUpload === "error" && (
                <>
                  <p
                    className="text-center text-sm font-semibold"
                    role="alert"
                    style={{ color: "var(--accent)" }}
                  >
                    O envio para o Muse falhou — o vídeo ainda está só
                    neste celular. Não descarte: tente enviar de novo.
                  </p>
                  <button
                    type="button"
                    onClick={retryUpload}
                    className="flex min-h-12 items-center justify-center rounded-xl px-4 text-base font-bold"
                    style={{
                      background: "var(--accent)",
                      color: "var(--on-accent)",
                    }}
                  >
                    Enviar para o Muse de novo
                  </button>
                </>
              )}
              {takeUpload !== "error" && (
                <>
                  <button
                    type="button"
                    onClick={recordAgain}
                    disabled={takeUpload === "uploading"}
                    className="flex min-h-14 items-center justify-center rounded-xl px-4 text-lg font-bold disabled:opacity-40"
                    style={{
                      background: "var(--accent)",
                      color: "var(--on-accent)",
                    }}
                  >
                    Gravar de novo
                  </button>
                  <p className="text-center text-sm" style={{ color: "var(--dim)" }}>
                    Volta para a leitura para gravar outro vídeo.{" "}
                    <strong style={{ color: "var(--text)" }}>
                      Este vídeo continua salvo no Muse
                    </strong>{" "}
                    — voltar não apaga nada.
                  </p>
                </>
              )}
              <a
                href={recordedUrl}
                download={`gravacao-teleprompter.${ext}`}
                className="flex min-h-12 items-center justify-center rounded-xl border px-4 text-base font-semibold"
                style={{ borderColor: "var(--border)", background: "var(--surface)" }}
              >
                Baixar uma cópia no celular
              </a>
              {confirmDiscard ? (
                <div
                  className="flex flex-col gap-2 rounded-xl border p-3"
                  style={{ borderColor: "var(--accent)" }}
                  role="alert"
                >
                  <p className="text-center text-sm font-semibold">
                    Tem certeza? Descartar{" "}
                    <strong>apaga este vídeo do Muse (do servidor)</strong>{" "}
                    para sempre — ele some da lista de vídeos salvos e não dá
                    para recuperar. Se você só quer gravar outro vídeo, toque
                    em <strong>Gravar de novo</strong>: o vídeo fica salvo.
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmDiscard(false)}
                      className="min-h-12 flex-1 rounded-xl border px-4 text-base font-bold"
                      style={{
                        borderColor: "var(--border)",
                        background: "var(--surface)",
                        color: "var(--text)",
                      }}
                    >
                      Cancelar — manter o vídeo
                    </button>
                    <button
                      type="button"
                      onClick={discardRecording}
                      className="min-h-12 flex-1 rounded-xl px-4 text-base font-bold"
                      style={{
                        background: "var(--accent)",
                        color: "var(--on-accent)",
                      }}
                    >
                      Sim, apagar do Muse
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setConfirmDiscard(true)}
                    disabled={takeUpload === "uploading"}
                    className="min-h-12 rounded-xl border px-4 text-base font-semibold disabled:opacity-40"
                    style={{
                      borderColor: "var(--accent)",
                      color: "var(--accent)",
                      background: "transparent",
                    }}
                  >
                    Descartar vídeo
                  </button>
                  <p className="text-center text-sm" style={{ color: "var(--dim)" }}>
                    Cuidado: descartar{" "}
                    <strong style={{ color: "var(--accent)" }}>
                      apaga o vídeo do Muse (do servidor)
                    </strong>
                    , não é só sair desta tela.
                  </p>
                </>
              )}
              <p className="text-center text-sm" style={{ color: "var(--dim)" }}>
                Você também pode decidir pelo computador — não precisa mexer no celular.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ---- control view ---------------------------------------------------------------------
  if (view === "controle") {
    return (
      <div
        className="flex flex-col overflow-y-auto"
        style={{ background: "var(--bg)", color: "var(--text)", height: "100dvh" }}
      >
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-3 px-4 py-3 pb-safe">
          <div className="flex items-center justify-between gap-3">
            <h1 className="text-base font-bold">Controle remoto do celular</h1>
            <button
              type="button"
              onClick={() => setView("inicio")}
              className="rounded-md border px-2 py-1 text-xs font-semibold"
              style={{ borderColor: "var(--border)", background: "var(--surface)" }}
            >
              Trocar o papel deste aparelho
            </button>
          </div>

          <p className="text-xs" style={{ color: "var(--dim)" }}>
            Os comandos chegam ao celular em cerca de um segundo. O texto que
            você digitar abaixo vai sozinho para o celular, e a prévia rola
            aqui junto com ele. Quando uma gravação termina, o celular envia
            o vídeo sozinho para cá: ele fica guardado na seção “Vídeos
            salvos”, pronto para assistir ou baixar.
          </p>

          <section aria-label="Rolagem" className="flex flex-col gap-1.5">
            <h2 className="text-xs font-semibold" style={{ color: "var(--dim)" }}>
              Rolagem do texto
            </h2>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => sendRemote("start", true)}
                className="min-h-9 flex-1 rounded-lg px-3 text-sm font-bold"
                style={{ background: "var(--accent)", color: "var(--on-accent)" }}
              >
                Começar
              </button>
              <button
                type="button"
                onClick={() => sendRemote("pause")}
                className="min-h-9 flex-1 rounded-lg border px-3 text-sm font-semibold"
                style={{ borderColor: "var(--border)", background: "var(--surface)" }}
              >
                Pausar
              </button>
              <button
                type="button"
                onClick={() => sendRemote("restart")}
                className="min-h-9 flex-1 rounded-lg border px-3 text-sm font-semibold"
                style={{ borderColor: "var(--border)", background: "var(--surface)" }}
              >
                Voltar ao início
              </button>
            </div>
          </section>

          <section aria-label="Câmera e gravação" className="flex flex-col gap-1.5">
            <h2 className="text-xs font-semibold" style={{ color: "var(--dim)" }}>
              Câmera e gravação
            </h2>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => sendRemote("recordStart", true)}
                className="min-h-9 flex-1 rounded-lg border-2 px-3 text-sm font-bold"
                style={{ borderColor: "var(--accent)", color: "var(--accent)" }}
              >
                ● Iniciar gravação
              </button>
              <button
                type="button"
                onClick={() => sendRemote("recordStop")}
                className="min-h-9 flex-1 rounded-lg border px-3 text-sm font-semibold"
                style={{ borderColor: "var(--border)", background: "var(--surface)" }}
              >
                Parar gravação
              </button>
              <button
                type="button"
                onClick={() => sendRemote("cameraOn")}
                className="min-h-9 flex-1 rounded-lg border px-3 text-sm font-semibold"
                style={{ borderColor: "var(--border)", background: "var(--surface)" }}
              >
                Ligar câmera
              </button>
              <button
                type="button"
                onClick={() => sendRemote("cameraOff")}
                className="min-h-9 flex-1 rounded-lg border px-3 text-sm font-semibold"
                style={{ borderColor: "var(--border)", background: "var(--surface)" }}
              >
                Desligar câmera
              </button>
            </div>
            <p className="text-[11px]" style={{ color: "var(--dim)" }}>
              Iniciar gravação é um clique só: grava e já roda o teleprompter junto.
            </p>
          </section>

          <section aria-label="Vídeo gravado no celular" className="flex flex-col gap-1.5">
            <h2 className="text-xs font-semibold" style={{ color: "var(--dim)" }}>
              Vídeo no celular
            </h2>
            {phoneRecStatus === "recording" && (
              <p className="text-sm font-semibold" role="status" style={{ color: "var(--accent)" }}>
                ● Gravando no celular agora — pare a gravação para decidir o que fazer com o vídeo.
              </p>
            )}
            {phoneRecStatus === "uploading" && (
              <p className="text-sm font-semibold" role="status">
                Enviando o vídeo do celular para cá…
                {phoneRecSeconds !== null && (
                  <>
                    {" "}
                    (<strong>{formatClock(phoneRecSeconds)}</strong> de gravação)
                  </>
                )}{" "}
                — ele aparece em “Vídeos salvos” assim que o envio termina.
              </p>
            )}
            {phoneRecStatus === "uploadError" && (
              <>
                <p className="text-sm font-semibold" role="alert" style={{ color: "var(--accent)" }}>
                  O envio do vídeo falhou — ele ainda está só no celular. Tente enviar de novo daqui, sem tocar no celular:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => sendRemote("saveTake")}
                    className="min-h-9 flex-1 rounded-lg px-3 text-sm font-bold"
                    style={{ background: "var(--accent)", color: "var(--on-accent)" }}
                  >
                    Enviar para o Muse de novo
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sendRemote("discardTake");
                      setPhoneRecStatus("idle");
                      setPhoneRecSeconds(null);
                    }}
                    className="min-h-9 flex-1 rounded-lg border px-3 text-sm font-semibold"
                    style={{
                      borderColor: "var(--accent)",
                      color: "var(--accent)",
                      background: "transparent",
                    }}
                  >
                    Descartar vídeo (só apaga do celular — ele não chegou ao Muse)
                  </button>
                </div>
              </>
            )}
            {phoneRecStatus === "review" && (
              <>
                <p className="text-sm" role="status">
                  Vídeo já salvo aqui
                  {phoneRecSeconds !== null && (
                    <>
                      {" "}
                      — <strong>{formatClock(phoneRecSeconds)}</strong> de gravação
                    </>
                  )}
                  . Ele já está guardado em “Vídeos salvos”. Para gravar outro,
                  volte para a leitura — o vídeo continua salvo. Descartar é
                  outra coisa: apaga o vídeo daqui do servidor.
                </p>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      sendRemote("saveTake");
                      setPhoneRecStatus("idle");
                      setPhoneRecSeconds(null);
                    }}
                    className="min-h-9 flex-1 rounded-lg px-3 text-sm font-bold"
                    style={{ background: "var(--accent)", color: "var(--on-accent)" }}
                  >
                    Gravar de novo (vídeo fica salvo)
                  </button>
                  {panelConfirmDiscard ? (
                    <>
                      <button
                        type="button"
                        onClick={() => setPanelConfirmDiscard(false)}
                        className="min-h-9 flex-1 rounded-lg border px-3 text-sm font-bold"
                        style={{
                          borderColor: "var(--border)",
                          background: "var(--surface)",
                          color: "var(--text)",
                        }}
                      >
                        Cancelar — manter o vídeo
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          sendRemote("discardTake");
                          setPanelConfirmDiscard(false);
                          setPhoneRecStatus("idle");
                          setPhoneRecSeconds(null);
                        }}
                        className="min-h-9 flex-1 rounded-lg px-3 text-sm font-bold"
                        style={{ background: "var(--accent)", color: "var(--on-accent)" }}
                      >
                        Sim, apagar do Muse
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setPanelConfirmDiscard(true)}
                      className="min-h-9 flex-1 rounded-lg border px-3 text-sm font-semibold"
                      style={{
                        borderColor: "var(--accent)",
                        color: "var(--accent)",
                        background: "transparent",
                      }}
                    >
                      Descartar vídeo
                    </button>
                  )}
                </div>
                {panelConfirmDiscard ? (
                  <p className="text-[11px] font-semibold" role="alert" style={{ color: "var(--accent)" }}>
                    Descartar apaga este vídeo do Muse (do servidor) para
                    sempre — não é só liberar o celular. Para só gravar outro,
                    use “Gravar de novo”: o vídeo fica salvo.
                  </p>
                ) : (
                  <p className="text-[11px]" style={{ color: "var(--dim)" }}>
                    “Gravar de novo” só libera o celular para a próxima gravação — o vídeo continua guardado aqui. Descartar apaga o vídeo guardado no servidor.
                  </p>
                )}
              </>
            )}
            {phoneRecStatus === "idle" && (
              <p className="text-xs" style={{ color: "var(--dim)" }} role="status">
                Nenhum vídeo esperando decisão. Quando uma gravação terminar, ela é enviada sozinha para cá e aparece em “Vídeos salvos”.
              </p>
            )}
          </section>

          <section aria-label="Vídeos salvos" className="flex flex-col gap-1.5">
            <h2 className="text-xs font-semibold" style={{ color: "var(--dim)" }}>
              Vídeos salvos
            </h2>
            {takesQuery.data && takesQuery.data.takes.length === 0 && (
              <p className="text-xs" style={{ color: "var(--dim)" }} role="status">
                Nenhum vídeo salvo ainda. Cada gravação terminada é enviada pelo celular e aparece aqui sozinha.
              </p>
            )}
            {takesQuery.data && takesQuery.data.takes.length > 0 && (
              <ul className="flex flex-col gap-1.5">
                {takesQuery.data.takes.map((take) => (
                  <li
                    key={take.id}
                    className="flex flex-wrap items-center gap-2 rounded-xl border px-3 py-2"
                    style={{
                      borderColor: "var(--border)",
                      background: "var(--surface)",
                    }}
                  >
                    <span className="text-sm font-semibold">
                      Take nº {take.id}
                    </span>
                    <span className="text-xs" style={{ color: "var(--dim)" }}>
                      {formatClock(take.seconds)} ·{" "}
                      {new Date(take.createdAt).toLocaleString("pt-BR", {
                        day: "2-digit",
                        month: "2-digit",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}{" "}
                      · {(take.sizeBytes / 1_000_000).toFixed(1).replace(".", ",")} MB
                    </span>
                    <span className="flex-1" />
                    <button
                      type="button"
                      aria-expanded={watchingTakeId === take.id}
                      onClick={() =>
                        setWatchingTakeId((current) =>
                          current === take.id ? null : take.id,
                        )
                      }
                      className="rounded-lg px-3 py-1.5 text-sm font-bold"
                      style={{
                        background: "var(--accent)",
                        color: "var(--on-accent)",
                      }}
                    >
                      {watchingTakeId === take.id ? "Fechar vídeo" : "Assistir"}
                    </button>
                    <button
                      type="button"
                      disabled={downloadingTakeId === take.id}
                      onClick={() => void downloadTake(take)}
                      className="rounded-lg border px-3 py-1.5 text-sm font-semibold"
                      style={{
                        borderColor: "var(--border)",
                        color: "var(--text)",
                        background: "transparent",
                        opacity: downloadingTakeId === take.id ? 0.6 : 1,
                      }}
                    >
                      {downloadingTakeId === take.id
                        ? "Baixando…"
                        : "Baixar"}
                    </button>
                    {watchingTakeId === take.id && (
                      <span className="basis-full">
                        <video
                          src={take.url}
                          controls
                          autoPlay
                          playsInline
                          preload="metadata"
                          aria-label={`Vídeo do take nº ${take.id}`}
                          className="mt-1 w-full rounded-lg bg-black"
                          style={{ maxHeight: "60dvh" }}
                        />
                      </span>
                    )}
                    <button
                      type="button"
                      aria-label={`Apagar o take nº ${take.id}`}
                      onClick={() => deleteTakeMut.mutate(take.id)}
                      className="rounded-lg border px-3 py-1.5 text-sm font-semibold"
                      style={{
                        borderColor: "var(--accent)",
                        color: "var(--accent)",
                        background: "transparent",
                      }}
                    >
                      Apagar
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {takeDownloadError && (
              <p className="text-xs" style={{ color: "var(--accent)" }} role="alert">
                {takeDownloadError}
              </p>
            )}
          </section>

          <section aria-label="Prévia do texto" className="flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-xs font-semibold" style={{ color: "var(--dim)" }}>
                O texto, como está no celular
              </h2>
              <span
                className="text-[11px] font-semibold"
                style={{ color: ctrlPlaying ? "#3fb68b" : "var(--dim)" }}
                role="status"
              >
                {ctrlPlaying
                  ? "● Rolando aqui também"
                  : "Prévia parada — Começar rola aqui e no celular"}
              </span>
            </div>
            <div
              ref={ctrlViewportRef}
              className="relative h-[36dvh] min-h-[200px] overflow-hidden rounded-xl border bg-black"
              style={{ borderColor: "var(--border)" }}
            >
              <div
                className="absolute inset-0"
                style={{ transform: mirror ? "scaleX(-1)" : undefined }}
              >
                <div
                  ref={ctrlContentRef}
                  className="absolute left-0 top-0 w-full px-5"
                  style={{ willChange: "transform" }}
                >
                  <p
                    style={{
                      fontSize,
                      lineHeight: 1.35,
                      fontWeight: 700,
                      whiteSpace: "pre-wrap",
                    }}
                  >
                    {script || "Carregando o roteiro…"}
                  </p>
                </div>
              </div>
              <div
                aria-hidden
                className="pointer-events-none absolute inset-x-0"
                style={{ top: `${READING_GUIDE_FRACTION * 100}%` }}
              >
                <div
                  className="w-full"
                  style={{
                    height: Math.round(fontSize * 1.35),
                    background: "rgba(229, 72, 77, 0.08)",
                    borderTop: "1px solid rgba(229, 72, 77, 0.45)",
                    borderBottom: "1px solid rgba(229, 72, 77, 0.45)",
                  }}
                />
              </div>
            </div>
          </section>

          <section aria-label="Posição do celular" className="flex flex-col gap-1.5">
            <h2 className="text-xs font-semibold" style={{ color: "var(--dim)" }}>
              Posição do celular — em pé ou deitado
            </h2>
            {rotationPicker((value) => {
              noteRotationIntent(value);
              applyRotation(value);
              // Save the position in the shared state AND send it as a
              // command. The command makes the phone react at once; the
              // saved state is what keeps it there — sending only the
              // command left the saved state at "Em pé", and the
              // phone's sync loop reverted the screen within a second.
              updateSettingsMut.mutate({
                speed,
                fontSize,
                mirror,
                rotation: value,
              });
              sendCommandMut.mutate({
                type: "settings",
                speed,
                fontSize,
                mirror,
                rotation: value,
              });
            })}
            <p className="text-[11px]" style={{ color: "var(--dim)" }}>
              Deitado: o texto gira no celular e as linhas ficam largas, para
              gravar com o celular de lado e cortar o vídeo depois, na edição.
              A escolha fica salva e vale nos dois aparelhos.
            </p>
          </section>

          <section aria-label="Ajustes remotos" className="flex flex-col gap-2">
            <h2 className="text-xs font-semibold" style={{ color: "var(--dim)" }}>
              Ajustes
            </h2>
            <div className="grid gap-x-4 gap-y-2 sm:grid-cols-2">
              <label className="flex flex-col gap-1 text-xs">
                <span>
                  Velocidade da rolagem: <strong>{speed}</strong>
                </span>
                <input
                  {...FIELDS.updateSettings.speed}
                  type="range"
                  aria-label="Velocidade da rolagem"
                  value={speed}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setSpeed(v);
                    speedRef.current = v;
                  }}
                />
              </label>
              <label className="flex flex-col gap-1 text-xs">
                <span>
                  Tamanho da letra: <strong>{fontSize}px</strong>
                </span>
                <input
                  {...FIELDS.updateSettings.fontSize}
                  type="range"
                  aria-label="Tamanho da letra"
                  value={fontSize}
                  onChange={(e) => setFontSize(Number(e.target.value))}
                />
              </label>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <label className="flex min-h-8 items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={mirror}
                  onChange={(e) => setMirror(e.target.checked)}
                  className="h-4 w-4"
                />
                Espelhar o texto
              </label>
              <button
                type="button"
                onClick={() => sendRemote("settings", true)}
                className="min-h-9 rounded-lg border px-3 text-sm font-semibold"
                style={{ borderColor: "var(--border)", background: "var(--surface)" }}
              >
                Aplicar ajustes no celular
              </button>
            </div>
          </section>

          <section aria-label="Roteiro" className="flex flex-col gap-1.5">
            <h2 className="text-xs font-semibold" style={{ color: "var(--dim)" }}>
              Roteiro — digite aqui e ele vai sozinho para o celular
            </h2>
            <textarea
              {...FIELDS.updateScript.script}
              aria-label="Texto do roteiro"
              value={script}
              onChange={(e) => {
                setScript(e.target.value);
                setScriptDirty(true);
              }}
              rows={5}
              className="w-full rounded-xl border p-3 text-sm"
              style={{
                borderColor: "var(--border)",
                background: "var(--surface)",
                color: "var(--text)",
              }}
            />
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => saveScript(script)}
                className="min-h-9 rounded-lg border px-3 text-sm font-semibold"
                style={{ borderColor: "var(--border)", background: "var(--surface)" }}
              >
                Enviar agora
              </button>
              <p className="text-xs" style={{ color: "var(--dim)" }} role="status">
                {scriptDirty
                  ? "Enviando… o texto vai sozinho para o celular."
                  : updateScriptMut.isPending
                    ? "Enviando para o celular…"
                    : lastSentAt
                      ? `✓ Roteiro enviado às ${lastSentAt} — aparece no celular em ~1 segundo.`
                      : "Este é o texto que está no celular agora."}
              </p>
            </div>
          </section>

          <section aria-label="Últimos comandos" className="flex flex-col gap-1">
            <h2 className="text-xs font-semibold" style={{ color: "var(--dim)" }}>
              Últimos comandos enviados
            </h2>
            {sentLog.length === 0 ? (
              <p className="text-xs" style={{ color: "var(--dim)" }}>
                Nenhum comando enviado ainda nesta sessão.
              </p>
            ) : (
              <ul className="flex flex-col gap-0.5">
                {sentLog.map((entry) => (
                  <li key={entry.id} className="text-xs">
                    <span className="font-semibold" style={{ color: "#3fb68b" }}>
                      ✓
                    </span>{" "}
                    {entry.label}{" "}
                    <span style={{ color: "var(--dim)" }}>às {entry.time}</span>
                  </li>
                ))}
              </ul>
            )}
            {stateQuery.data && (
              <p className="text-xs" style={{ color: "var(--dim)" }}>
                Último comando no servidor: #{stateQuery.data.lastCommandId}
              </p>
            )}
          </section>

          {notice && (
            <p role="alert" className="text-sm" style={{ color: "var(--accent)" }}>
              {notice}
            </p>
          )}
        </div>
      </div>
    );
  }

  // ---- reading view ------------------------------------------------------------------------
  // The preview's rendered spot, clamped into the reading frame's
  // CURRENT layout size. The remembered spot is in pixels of the
  // orientation where it was dropped; sideways, the frame's height is
  // the old width, so an upright spot can sit hundreds of pixels below
  // the landscape frame's bottom edge — the preview rendered there,
  // effectively gone, whenever the camera was turned on after the
  // rotation (the re-clamp effects above only run at rotation time and
  // only while the preview is mounted). Clamping here, on every
  // render, keeps the whole preview on screen in both orientations:
  // sideways it lands on the bottom edge, at the right if it was
  // dropped near the right. The frame's layout size mirrors
  // frameStyleFor: swapped while the CSS rotation is ±90.
  const frameLayoutW =
    cssRotation === 90 || cssRotation === -90 ? viewSize.h : viewSize.w;
  const frameLayoutH =
    cssRotation === 90 || cssRotation === -90 ? viewSize.w : viewSize.h;
  // Matches the preview's classes: w-[30%] max-w-[190px], aspect 4/3
  // in a landscape frame and 3/4 upright.
  const previewW = Math.min(frameLayoutW * 0.3, 190);
  const previewH = previewW * (frameLandscape ? 3 / 4 : 4 / 3);
  const previewClampedPos = previewPos
    ? {
        x: Math.min(
          Math.max(0, previewPos.x),
          Math.max(0, frameLayoutW - previewW),
        ),
        y: Math.min(
          Math.max(0, previewPos.y),
          Math.max(0, frameLayoutH - previewH),
        ),
      }
    : null;

  return (
    <div
      className="fixed inset-0 overflow-hidden"
      style={{ background: "var(--bg)", color: "var(--text)" }}
    >
      {/* The reading area lives inside the rotatable frame: upright it
          fills the screen; sideways the frame is the screen size swapped
          and rotated, so the text reads landscape with the phone lying
          on its side. The settings sheet and the editor stay outside
          the frame, in the phone's physical orientation. */}
      <div style={frameStyleFor(cssRotation, viewSize.w, viewSize.h)}>
      <div
        ref={viewportRef}
        className="relative h-full w-full overflow-hidden"
        onPointerDown={() => {
          if (settingsOpen) return;
          if (showControls) {
            if (hideTimerRef.current !== null) {
              window.clearTimeout(hideTimerRef.current);
              hideTimerRef.current = null;
            }
            setShowControls(false);
          } else {
            poke();
          }
        }}
      >
        <div
          className="absolute inset-0"
          style={{ transform: mirror ? "scaleX(-1)" : undefined }}
        >
          <div
            ref={contentRef}
            className="absolute left-0 top-0 w-full px-5 sm:px-10"
            style={{
              willChange: "transform",
              // The text uses the full width: the camera preview starts at
              // the bottom of the screen and can be dragged away, so the
              // lines near the reading guide at the top are never covered.
            }}
          >
            <p
              style={{
                fontSize,
                lineHeight: 1.35,
                fontWeight: 700,
                whiteSpace: "pre-wrap",
              }}
            >
              {script || "Carregando o roteiro…"}
            </p>
          </div>
        </div>

        {/* Reading guide: a fixed band near the top of the screen, right
            under the camera. The line being read passes through this band,
            so the eyes stay up by the lens instead of chasing the text
            down the screen. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0"
          style={{ top: `${READING_GUIDE_FRACTION * 100}%` }}
        >
          <div
            className="relative w-full"
            style={{
              height: Math.round(fontSize * 1.35),
              background: "rgba(229, 72, 77, 0.08)",
              borderTop: "1px solid rgba(229, 72, 77, 0.45)",
              borderBottom: "1px solid rgba(229, 72, 77, 0.45)",
            }}
          >
            <span
              className="absolute left-1 top-1/2 -translate-y-1/2 text-base font-bold"
              style={{ color: "var(--accent)" }}
            >
              ▶
            </span>
            <span
              className="absolute right-1 top-1/2 -translate-y-1/2 text-base font-bold"
              style={{ color: "var(--accent)" }}
            >
              ◀
            </span>
          </div>
          {!playing && !recording && (
            <div className="mx-auto mt-1.5 w-fit rounded-lg bg-black/75 px-3 py-1.5">
              <p
                className="text-center text-xs font-semibold"
                style={{ color: "var(--text)" }}
              >
                Leia a linha dentro da faixa, olhando para a câmera
              </p>
              <p
                className="text-center text-[11px]"
                style={{ color: "var(--dim)" }}
              >
                Toque na tela para ver os ajustes
              </p>
            </div>
          )}
        </div>

        {cameraOn && (
          <div
            ref={previewRef}
            role="button"
            tabIndex={0}
            aria-label="Sua imagem da câmera. Arraste para mover a janelinha para onde não atrapalhar a leitura."
            title="Arraste para mover"
            onPointerDown={onPreviewPointerDown}
            onPointerMove={onPreviewPointerMove}
            onPointerUp={endPreviewDrag}
            onPointerCancel={endPreviewDrag}
            onKeyDown={onPreviewKeyDown}
            className={`absolute z-10 w-[30%] max-w-[190px] cursor-grab touch-none select-none overflow-hidden rounded-xl border border-white/25 shadow-lg active:cursor-grabbing ${
              frameLandscape ? "aspect-[4/3]" : "aspect-[3/4]"
            }`}
            style={
              previewClampedPos
                ? { left: previewClampedPos.x, top: previewClampedPos.y }
                : { right: 12, bottom: 12 }
            }
          >
            {/* The video rotates WITH the reading frame's CSS
                rotation (plus any manual "Girar imagem" steps):
                this phone's camera stream arrives flipped 180°
                inside the sideways frame, so the two rotations add
                up to the half-turn that shows the presenter
                standing, not lying sideways or upside down. Turned
                ±90° its box is swapped (width = preview height,
                height = preview width) so the rotated image still
                fills the preview exactly. */}
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className="pointer-events-none absolute object-cover"
              style={{
                left: "50%",
                top: "50%",
                width:
                  camRotation === 90 || camRotation === 270
                    ? previewH
                    : previewW,
                height:
                  camRotation === 90 || camRotation === 270
                    ? previewW
                    : previewH,
                transform: `translate(-50%, -50%) rotate(${camRotation}deg)`,
              }}
              aria-label="Sua imagem da câmera"
            />
            <button
              type="button"
              aria-label="Girar a imagem da câmera em 90 graus, se você estiver aparecendo de lado ou de ponta cabeça"
              title="Girar imagem"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={cycleCamRotation}
              className="absolute bottom-1 left-1 z-10 rounded bg-black/60 px-1.5 py-0.5 text-[10px] font-semibold text-white/85"
            >
              ↻ Girar imagem
            </button>
            {recording && (
              <div className="pointer-events-none absolute left-2 top-2 flex items-center gap-1.5 rounded-md bg-black/70 px-2 py-1">
                <span className="rec-dot inline-block h-2.5 w-2.5 rounded-full bg-red-500" />
                <span className="text-xs font-bold tabular-nums text-white">
                  REC {formatClock(recSeconds)}
                </span>
              </div>
            )}
            <div className="pointer-events-none absolute bottom-1 right-1 rounded bg-black/60 px-1.5 py-0.5 text-[10px] font-semibold text-white/85">
              ⠿ arraste
            </div>
          </div>
        )}

        {camError && (
          <div
            role="alert"
            className="absolute left-3 right-3 top-3 rounded-xl bg-black/85 p-3 text-sm text-white"
          >
            {camError}
            <button
              type="button"
              onClick={() => setCamError(null)}
              className="ml-2 font-bold underline"
            >
              Fechar
            </button>
          </div>
        )}

        {/* No button bar on the phone: the computer drives everything.
            A tap on the screen reveals this one discreet button, which
            opens the settings sheet; it hides itself after a few seconds
            and the moment the scroll or a recording starts. */}
        {showControls && !settingsOpen && (
          <div className="absolute bottom-3 left-3 right-3 z-20 mb-safe flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              aria-label="Abrir ajustes do teleprompter"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => setSettingsOpen(true)}
              className="rounded-full border border-white/25 bg-black/55 px-3.5 py-2 text-sm font-semibold text-white/90"
            >
              Ajustes
            </button>
            {/* Quick position switch, right on the reading screen: the
                full three-way picker also lives in the settings sheet,
                but laying the phone down should not take three taps
                through a menu. */}
            <div
              className="flex overflow-hidden rounded-full border border-white/25 bg-black/55"
              role="radiogroup"
              aria-label="Posição do celular"
            >
              {rotationOptions.map((option) => {
                const active = rotation === option.value;
                const shortLabel =
                  option.value === 0
                    ? "Em pé"
                    : option.value === 90
                      ? "Deitado · câm. esq."
                      : "Deitado · câm. dir.";
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    title={option.label}
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={() => changeRotation(option.value)}
                    className="px-3 py-2 text-xs font-semibold text-white/90"
                    style={
                      active
                        ? {
                            background: "var(--accent)",
                            color: "var(--on-accent)",
                          }
                        : undefined
                    }
                  >
                    {shortLabel}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
      </div>

      {settingsOpen && (
        <div
          className="fixed inset-x-0 bottom-0 z-40 max-h-[88dvh] overflow-y-auto border-t pb-safe shadow-2xl"
          style={{ borderColor: "var(--border)", background: "var(--surface)" }}
        >
          <div className="flex flex-col gap-3 px-4 pt-3">
              <label className="flex flex-col gap-1 text-sm">
                <span>
                  Velocidade: <strong>{speed}</strong>
                </span>
                <input
                  {...FIELDS.updateSettings.speed}
                  type="range"
                  aria-label="Velocidade da rolagem"
                  value={speed}
                  onChange={(e) => changeSpeed(Number(e.target.value))}
                />
              </label>
              <label className="flex flex-col gap-1 text-sm">
                <span>
                  Tamanho da letra: <strong>{fontSize}px</strong>
                </span>
                <input
                  {...FIELDS.updateSettings.fontSize}
                  type="range"
                  aria-label="Tamanho da letra"
                  value={fontSize}
                  onChange={(e) => changeFontSize(Number(e.target.value))}
                />
              </label>
              <label className="flex min-h-9 items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={mirror}
                  onChange={(e) => changeMirror(e.target.checked)}
                  className="h-5 w-5"
                />
                Espelhar o texto
              </label>
              <div className="flex flex-col gap-1.5">
                <span className="text-sm">Posição do celular</span>
                {rotationPicker(changeRotation)}
                <p className="text-xs" style={{ color: "var(--dim)" }}>
                  Deitado: o texto gira e as linhas ficam largas, para gravar
                  com o celular de lado e cortar o vídeo depois, na edição. A
                  faixa de leitura continua junto da câmera.
                </p>
              </div>
              <div className="flex flex-wrap gap-2 pb-1">
                <button
                  type="button"
                  onClick={() => (cameraOn ? stopCamera() : void startCamera())}
                  className="min-h-10 rounded-lg border px-3 text-sm font-semibold"
                  style={{ borderColor: "var(--border)" }}
                >
                  {cameraOn ? "Desligar câmera" : "Ligar câmera"}
                </button>
                <button
                  type="button"
                  onClick={() => void switchCamera()}
                  disabled={!cameraOn}
                  className="min-h-10 rounded-lg border px-3 text-sm font-semibold disabled:opacity-40"
                  style={{ borderColor: "var(--border)" }}
                >
                  Trocar câmera
                </button>
                <button
                  type="button"
                  onClick={cycleCamRotation}
                  disabled={!cameraOn}
                  className="min-h-10 rounded-lg border px-3 text-sm font-semibold disabled:opacity-40"
                  style={{ borderColor: "var(--border)" }}
                >
                  Girar imagem da câmera
                </button>
                <button
                  type="button"
                  onClick={toggleFullscreen}
                  className="min-h-10 rounded-lg border px-3 text-sm font-semibold"
                  style={{ borderColor: "var(--border)" }}
                >
                  Tela cheia
                </button>
                <button
                  type="button"
                  onClick={openEditor}
                  className="min-h-10 rounded-lg border px-3 text-sm font-semibold"
                  style={{ borderColor: "var(--border)" }}
                >
                  Colar / editar texto
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="min-h-10 rounded-lg border px-3 text-sm font-semibold"
                  style={{ borderColor: "var(--border)" }}
                >
                  Abrir arquivo (.txt/.srt)
                </button>
                <button
                  type="button"
                  onClick={() => setView("inicio")}
                  className="min-h-10 rounded-lg border px-3 text-sm font-semibold"
                  style={{ borderColor: "var(--border)" }}
                >
                  Trocar o papel deste aparelho
                </button>
                <button
                  type="button"
                  onClick={() => setSettingsOpen(false)}
                  className="min-h-10 rounded-lg border px-3 text-sm font-semibold"
                  style={{ borderColor: "var(--border)" }}
                >
                  Fechar ajustes
                </button>
              </div>
            </div>

          <div className="flex items-center gap-1.5 px-2 py-2">
            <button
              type="button"
              onClick={() => {
                if (playing) {
                  pauseScroll();
                } else {
                  setSettingsOpen(false);
                  startScroll();
                  poke();
                }
              }}
              className="min-h-12 min-w-0 flex-1 whitespace-nowrap rounded-xl px-2 text-base font-bold"
              style={{ background: "var(--accent)", color: "var(--on-accent)" }}
            >
              {playing ? "Pausar" : "Começar"}
            </button>
            <button
              type="button"
              onClick={resetScroll}
              aria-label="Voltar ao início do texto"
              className="min-h-12 whitespace-nowrap rounded-xl border px-2.5 text-sm font-semibold"
              style={{ borderColor: "var(--border)" }}
            >
              Início
            </button>
            <button
              type="button"
              onClick={() => {
                if (recording) stopRecording();
                else {
                  setSettingsOpen(false);
                  void startRecording();
                  poke();
                }
              }}
              className="min-h-12 whitespace-nowrap rounded-xl border-2 px-2.5 text-sm font-bold tabular-nums"
              style={{
                borderColor: "var(--accent)",
                color: recording ? "var(--on-accent)" : "var(--accent)",
                background: recording ? "var(--accent)" : "transparent",
              }}
            >
              {recording ? `■ Parar ${formatClock(recSeconds)}` : "● Gravar"}
            </button>
          </div>
          {notice && (
            <p
              role="alert"
              className="px-4 pb-2 text-sm"
              style={{ color: "var(--accent)" }}
            >
              {notice}
            </p>
          )}
        </div>
      )}

      {notice && !settingsOpen && (
        <div
          role="alert"
          className="fixed inset-x-3 bottom-3 z-40 mb-safe rounded-xl bg-black/85 p-3 text-sm text-white"
        >
          {notice}
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="ml-2 font-bold underline"
          >
            Fechar
          </button>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept=".txt,.srt,text/plain"
        className="hidden"
        aria-label="Abrir arquivo de roteiro"
        onChange={(e) => {
          onFilePicked(e.target.files?.[0]);
          e.target.value = "";
        }}
      />

      {editorOpen && (
        <div
          className="fixed inset-0 z-50 flex flex-col"
          style={{ background: "var(--bg)", color: "var(--text)" }}
        >
          <div className="flex items-center justify-between px-4 py-3">
            <h2 className="text-lg font-bold">Roteiro</h2>
            <button
              type="button"
              onClick={() => void tryPaste()}
              className="min-h-10 rounded-lg border px-3 text-sm font-semibold"
              style={{ borderColor: "var(--border)", background: "var(--surface)" }}
            >
              Colar
            </button>
          </div>
          <p
            className="mx-4 mb-3 rounded-xl p-3 text-sm"
            style={{ background: "var(--surface)" }}
          >
            Para colar no celular: toque e segure dentro do campo abaixo e
            escolha <strong>Colar</strong>. Assim que colar, toque em Salvar —
            as marcações de tempo ([0-3 s]) são removidas sozinhas.
          </p>
          <textarea
            aria-label="Texto do roteiro"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            autoFocus
            className="mx-4 flex-1 resize-none rounded-xl border p-3 text-lg"
            style={{
              borderColor: "var(--border)",
              background: "var(--surface)",
              color: "var(--text)",
            }}
          />
          <div className="flex gap-2 px-4 py-3 pb-safe">
            <button
              type="button"
              onClick={() => setEditorOpen(false)}
              className="min-h-12 flex-1 rounded-xl border px-4 text-base font-semibold"
              style={{ borderColor: "var(--border)", background: "var(--surface)" }}
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={() => {
                saveScript(draft);
                setEditorOpen(false);
                resetScroll();
              }}
              className="min-h-12 flex-1 rounded-xl px-4 text-base font-bold"
              style={{ background: "var(--accent)", color: "var(--on-accent)" }}
            >
              Salvar roteiro
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
