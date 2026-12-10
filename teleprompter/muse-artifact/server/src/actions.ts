// Actions for the remote-controlled teleprompter.
//
// Two views share one server state:
// - The phone view (teleprompter + camera) reads `getState`, polls
//   `pollCommands` for remote commands, and reports local edits through
//   `updateScript` / `updateSettings`.
// - The control view (computer, or Muse acting for the user) sends
//   commands with `sendCommand` and edits the script/settings the same way.
// - When a take finishes, the phone uploads it to the server right away
//   (`uploadTake`, bytes in blob storage, row in `takes`) and reports
//   `recStatus: "review"` (via `reportRecording`): the take is already
//   saved with Muse at that point. The computer panel then offers
//   Salvar / Descartar, which travel back as `saveTake` / `discardTake`
//   commands — Salvar just confirms the stored take and returns the
//   phone to the reading screen (the take stays on the server), while
//   Descartar deletes it from the server — so the presenter decides
//   without ever picking up the phone. The phone's review screen has
//   the same two choices: a big "Gravar de novo" button that returns
//   to the reading screen keeping the stored take, and a two-step
//   Descartar that warns plainly it deletes the video from the
//   server. Saving used to be only a browser download on the phone,
//   which silently failed for every take after the first; the upload
//   is now the save, and the panel lists the stored takes
//   (`listTakes`) with playable URLs.
//
// `rotation` is a shared display setting like speed/fontSize/mirror:
// 0 = phone upright, 90 / -90 = phone lying on its side, with the
// reading screen rotated so the text reads landscape.
//
// The script is seeded once with the day-1 short's script exactly as the
// user approved it (time markers stripped, "fila de padaria" line removed).

import {
defineAction,
z,
type ActionsModule,
type Ctx,
} from "@hatch/space-sdk";
import { asc, desc, eq, gt } from "drizzle-orm";
import * as schema from "./schema";

const DEFAULT_SCRIPT = `Seu sistema está lento e a primeira ideia é comprar uma máquina nova? Calma.

Quando alguém chega ao médico com febre, ele não opera: pede um exame. No banco de dados é igual.

Existe um relatório, o AWR, que funciona como um exame de sangue: mostra onde o banco perde tempo. Esperando o disco? Esperando outra tarefa? Ou uma conta refeita sem necessidade?

Em poucas horas eu sei onde está o problema.

E em muitos casos, não é a máquina. Comprar hardware é gastar dinheiro sem resolver nada.

Se o seu sistema está lento, me manda no DM a palavra DIAGNÓSTICO.`;

const DEFAULT_SPEED = 40;
const DEFAULT_FONT_SIZE = 44;

const recStatusType = z.enum([
  "idle",
  "recording",
  "uploading",
  "review",
  "uploadError",
]);

// Reading-screen orientation: 0 = phone upright, 90 / -90 = phone lying
// on its side (the reading area rotates the other way so the text reads
// landscape). Only these three values are meaningful.
const rotationType = z.union([z.literal(-90), z.literal(0), z.literal(90)]);
type Rotation = z.infer<typeof rotationType>;

function asRotation(value: number | null | undefined): Rotation {
  return value === 90 || value === -90 ? value : 0;
}

const stateShape = z.object({
  script: z.string(),
  speed: z.number(),
  fontSize: z.number(),
  mirror: z.boolean(),
  rotation: rotationType,
  recStatus: recStatusType,
  recSeconds: z.number().nullable(),
  lastCommandId: z.number(),
});

type StateShape = z.infer<typeof stateShape>;

const commandType = z.enum([
  "start",
  "pause",
  "restart",
  "settings",
  "cameraOn",
  "cameraOff",
  "recordStart",
  "recordStop",
  "discardTake",
  "saveTake",
]);

const okShape = z.object({ ok: z.literal(true) });

async function readState(ctx: Ctx): Promise<StateShape> {
  const db = ctx.db<typeof schema>();
  const rows = await db.select().from(schema.state).limit(1);
  let row = rows[0];
  if (!row) {
    const [inserted] = await db
      .insert(schema.state)
      .values({
        id: 1,
        script: DEFAULT_SCRIPT,
        speed: DEFAULT_SPEED,
        fontSize: DEFAULT_FONT_SIZE,
        mirror: 0,
      })
      .returning();
    row = inserted;
  }
  const last = await db
    .select({ id: schema.commands.id })
    .from(schema.commands)
    .orderBy(desc(schema.commands.id))
    .limit(1);
  return {
    script: row?.script ?? DEFAULT_SCRIPT,
    speed: row?.speed ?? DEFAULT_SPEED,
    fontSize: row?.fontSize ?? DEFAULT_FONT_SIZE,
    mirror: (row?.mirror ?? 0) === 1,
    rotation: asRotation(row?.rotation),
    recStatus: row?.recStatus ?? "idle",
    recSeconds: row?.recSeconds ?? null,
    lastCommandId: last[0]?.id ?? 0,
  };
}

export const Actions = {
  getState: defineAction({
    description:
      "Returns the shared teleprompter state: current script, scroll speed, font size, mirror flag, reading-screen rotation (0 = phone upright, 90 / -90 = phone lying on its side), the phone's recording status (idle, recording, or review — a finished take waiting for a save/discard decision, with its length in seconds), and the id of the most recent remote command.",
    request: z.object({}),
    response: stateShape,
    async handler(ctx): Promise<StateShape> {
      return readState(ctx);
    },
  }),

  updateScript: defineAction({
    description:
      "Replaces the teleprompter script with new text; every open view picks the new script up.",
    request: z.object({ script: z.string().max(20000) }),
    response: okShape,
    async handler(ctx, args): Promise<z.infer<typeof okShape>> {
      const db = ctx.db<typeof schema>();
      await readState(ctx);
      await db
        .update(schema.state)
        .set({ script: args.script, updatedAt: new Date() });
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  updateSettings: defineAction({
    description:
      "Updates the shared display settings (scroll speed in px/s, font size in px, mirror on/off, reading-screen rotation 0/90/-90 for upright or sideways phone); omitted fields keep their current values.",
    request: z.object({
      speed: z.number().int().min(5).max(200).optional(),
      fontSize: z.number().int().min(20).max(96).optional(),
      mirror: z.boolean().optional(),
      rotation: rotationType.optional(),
    }),
    response: okShape,
    async handler(ctx, args): Promise<z.infer<typeof okShape>> {
      const db = ctx.db<typeof schema>();
      await readState(ctx);
      await db
        .update(schema.state)
        .set({
          ...(args.speed !== undefined ? { speed: args.speed } : {}),
          ...(args.fontSize !== undefined ? { fontSize: args.fontSize } : {}),
          ...(args.mirror !== undefined ? { mirror: args.mirror ? 1 : 0 } : {}),
          ...(args.rotation !== undefined ? { rotation: args.rotation } : {}),
          updatedAt: new Date(),
        });
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  reportRecording: defineAction({
    description:
      "The phone reports its recording status: 'recording' while a take is being recorded, 'uploading' while the finished take is being sent to the server, 'review' when the take is stored on the server and waiting for a save/discard decision (seconds = the take's length), 'uploadError' when the send failed and the take exists only in the phone's memory, or 'idle' when no take is pending. The computer's control panel reads this to offer Salvar / Descartar for the waiting take.",
    request: z.object({
      status: recStatusType,
      seconds: z.number().int().min(0).max(86400).optional(),
    }),
    response: okShape,
    async handler(ctx, args): Promise<z.infer<typeof okShape>> {
      const db = ctx.db<typeof schema>();
      await readState(ctx);
      await db
        .update(schema.state)
        .set({
          recStatus: args.status,
          recSeconds:
            args.status === "review" ||
            args.status === "uploading" ||
            args.status === "uploadError"
              ? (args.seconds ?? null)
              : null,
          updatedAt: new Date(),
        });
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),

  sendCommand: defineAction({
    description:
      "Sends one remote-control command to the phone running the teleprompter: start, pause, restart, settings, cameraOn, cameraOff, recordStart, recordStop, discardTake (delete the waiting take from the server) or saveTake (confirm the waiting take — it stays stored on the server — and return the phone to the reading screen). Optional speed/fontSize/mirror/rotation ride along and are applied by the phone together with the command.",
    request: z.object({
      type: commandType,
      speed: z.number().int().min(5).max(200).optional(),
      fontSize: z.number().int().min(20).max(96).optional(),
      mirror: z.boolean().optional(),
      rotation: rotationType.optional(),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const [inserted] = await db
        .insert(schema.commands)
        .values({
          type: args.type,
          speed: args.speed ?? null,
          fontSize: args.fontSize ?? null,
          mirror: args.mirror === undefined ? null : args.mirror ? 1 : 0,
          rotation: args.rotation ?? null,
        })
        .returning();
      if (!inserted) {
        throw new Error("sendCommand: insert returned no rows");
      }
      ctx.invalidateQueries();
      return { id: inserted.id };
    },
  }),

  pollCommands: defineAction({
    description:
      "Returns every remote command with an id greater than `afterId`, oldest first, so the phone view can apply the ones it has not seen yet.",
    request: z.object({ afterId: z.number().int().min(0) }),
    response: z.object({
      commands: z.array(
        z.object({
          id: z.number(),
          type: commandType,
          speed: z.number().nullable(),
          fontSize: z.number().nullable(),
          mirror: z.boolean().nullable(),
          rotation: rotationType.nullable(),
        }),
      ),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.commands)
        .where(gt(schema.commands.id, args.afterId))
        .orderBy(asc(schema.commands.id))
        .limit(50);
      return {
        commands: rows.map((row) => ({
          id: row.id,
          type: row.type,
          speed: row.speed,
          fontSize: row.fontSize,
          mirror: row.mirror === null ? null : row.mirror === 1,
          rotation: row.rotation === null ? null : asRotation(row.rotation),
        })),
      };
    },
  }),

  uploadTake: defineAction({
    description:
      "Stores one finished recording take on the server: the phone sends the video (base64) the moment a recording stops, so the take is saved with Muse without depending on a browser download on the phone. Returns the new take's id.",
    request: z.object({
      dataBase64: z.string().min(1).max(90_000_000),
      mimeType: z.string().min(1).max(100),
      seconds: z.number().int().min(0).max(86400),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const bytes = Buffer.from(args.dataBase64, "base64");
      if (bytes.length === 0) {
        throw new Error("uploadTake: o vídeo chegou vazio.");
      }
      const db = ctx.db<typeof schema>();
      const blobKey = `takes/${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 10)}`;
      await ctx.blobs.put(blobKey, bytes, { contentType: args.mimeType });
      const [inserted] = await db
        .insert(schema.takes)
        .values({
          blobKey,
          mimeType: args.mimeType,
          seconds: args.seconds,
          sizeBytes: bytes.length,
        })
        .returning();
      if (!inserted) {
        throw new Error("uploadTake: insert returned no rows");
      }
      ctx.invalidateQueries();
      return { id: inserted.id };
    },
  }),

  listTakes: defineAction({
    description:
      "Lists the recording takes stored on the server, newest first, each with a playable/downloadable URL — the computer panel shows them so a saved take can be watched or downloaded without touching the phone.",
    request: z.object({}),
    response: z.object({
      takes: z.array(
        z.object({
          id: z.number(),
          url: z.string(),
          mimeType: z.string(),
          seconds: z.number(),
          sizeBytes: z.number(),
          createdAt: z.number(),
        }),
      ),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.takes)
        .orderBy(desc(schema.takes.id))
        .limit(50);
      const takes = await Promise.all(
        rows.map(async (row) => ({
          id: row.id,
          url: await ctx.blobs.getUrl(row.blobKey),
          mimeType: row.mimeType,
          seconds: row.seconds,
          sizeBytes: row.sizeBytes,
          createdAt: row.createdAt.getTime(),
        })),
      );
      return { takes };
    },
  }),

  deleteTake: defineAction({
    description:
      "Deletes one stored take (its row and its video bytes) — used when a take is discarded from the phone or from the computer panel.",
    request: z.object({ id: z.number().int().min(1) }),
    response: okShape,
    async handler(ctx, args): Promise<z.infer<typeof okShape>> {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.takes)
        .where(eq(schema.takes.id, args.id))
        .limit(1);
      const row = rows[0];
      if (row) {
        await ctx.blobs.delete(row.blobKey);
        await db.delete(schema.takes).where(eq(schema.takes.id, args.id));
      }
      ctx.invalidateQueries();
      return { ok: true as const };
    },
  }),
} satisfies ActionsModule;
