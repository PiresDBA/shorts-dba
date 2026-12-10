// Drizzle schema for this space.
//
// `state` is a single-row table (id = 1) holding the shared teleprompter
// state: the current script and the display settings. Both the phone view
// and the remote-control view read and write it, so a script or setting
// changed on the computer shows up on the phone.
//
// `commands` is the remote-control channel: every remote action (start,
// pause, restart, camera on/off, record start/stop, settings, and the
// save/discard decision for a finished take) is one row. The phone polls
// for rows with id greater than the last one it applied.
//
// `state.rec_status` is the phone reporting back: "recording" while a
// take is being recorded, "uploading" while the finished take is being
// sent to the server, "review" when a finished take is safely stored
// on the server and waiting for a save/discard decision (with its
// length in `rec_seconds`), "uploadError" when the send failed and the
// take still exists only in the phone's memory, and "idle" otherwise.
// The computer's control panel reads it to offer Salvar / Descartar
// for the waiting take, so the presenter never has to pick up the
// phone and lose its position.
//
// `takes` is one row per recorded take that was uploaded to the server
// (the video bytes live in blob storage under `blob_key`). A take is
// uploaded automatically the moment a recording stops — saving no
// longer depends on a browser download on the phone, which is how
// takes after the first one were lost. "Salvar" on either device just
// confirms the take (it is already stored); "Descartar" deletes the
// row and its blob.
//
// `rotation` (on `state`, and riding along on `commands`) is the reading
// screen's orientation: 0 = phone upright (portrait), 90 / -90 = phone
// lying on its side (landscape), the reading area rotated so the text
// reads wide and the reading guide stays by the camera. It is a shared
// setting like speed/fontSize/mirror: set on the phone's settings sheet
// or from the computer panel.

import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const state = sqliteTable("state", {
  id: integer("id").primaryKey(),
  script: text("script").notNull(),
  speed: integer("speed").notNull(),
  fontSize: integer("font_size").notNull(),
  mirror: integer("mirror").notNull(),
  rotation: integer("rotation").notNull().default(0),
  recStatus: text("rec_status", {
    enum: ["idle", "recording", "uploading", "review", "uploadError"],
  })
    .notNull()
    .default("idle"),
  recSeconds: integer("rec_seconds"),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const takes = sqliteTable("takes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  blobKey: text("blob_key").notNull(),
  mimeType: text("mime_type").notNull(),
  seconds: integer("seconds").notNull(),
  sizeBytes: integer("size_bytes").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const commands = sqliteTable("commands", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  type: text("type", {
    enum: [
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
    ],
  }).notNull(),
  speed: integer("speed"),
  fontSize: integer("font_size"),
  mirror: integer("mirror"),
  rotation: integer("rotation"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});
