# Infrared remote recordings

Open [the IR signal explorer](signal-explorer.html) directly in a browser. The explorer embeds the saved records and runs offline.

The map’s **A**, **B**, and **Both** buttons choose the visible signals. **Full captures** and **Selected bursts** set its time scope independently of the waveforms. Choose a burst in either comparison card. A recorded space of at least 20 ms separates bursts, and the separating space is excluded from the burst. These ranges are based on timing gaps.

## Archive

Flipwire retrieved these five files from the paired Flipper Zero’s `/ext/irda` directory. Each download was checked against the byte count in the device listing. The [recordings](recordings/) directory contains the unchanged downloads.

| File | Bytes | Saved records |
| --- | ---: | --- |
| [Ari_samsung.ir](recordings/Ari_samsung.ir) | 851 | Four raw captures |
| [Laserdisk.ir](recordings/Laserdisk.ir) | 601 | One raw capture |
| [Tony_samsung.ir](recordings/Tony_samsung.ir) | 26 | One Samsung32 record |
| [remote.ir](recordings/remote.ir) | 23 | One SIRC record |
| [remote2.ir](recordings/remote2.ir) | 141 | Five Samsung32 records |

## Read the plots

- **Raw captures.** The Pulse Map places each interval clockwise by its start time and outward by its duration on a logarithmic scale. The step plot shows the envelope on a shared time axis. Each raw recording in this set stores a 38 kHz carrier and 33% duty cycle. Use the waveform timing window to zoom into the first 50 or 100 ms of the waveform selection. Click either trace or move the keyboard-accessible cursor to read the mark or space at that time.
- **Decoded records.** Address and command are shown as stored hexadecimal values and most-significant-bit-first display strings. When the plotted selections are decoded, the field map plots address on the inner pair of rings and command on the outer pair. Within each pair, the inner ring represents zero and the outer ring one. Equal-width fields from the same saved protocol get bit-difference highlights in the comparison cards.
- **Mixed selection.** When the map shows both channels, it plots the raw capture and the decoded selection shows its stored fields in the comparison card. Solo the decoded selection to see its field map. Decoded entries lack recorded pulse timings in these files.
- **Inventory.** Filter by file or record type. Use the A or B buttons to load a record into the corresponding comparison slot. Click an archive filename to access the original file.

The downloaded files use a compact, line-oriented representation. The explorer reads the stored timings and fields without converting the archive files. Flipper’s developer documentation describes the raw-timing units and the separate parsed representation in the standard format. [Flipper Infrared File Formats](https://developer.flipper.net/flipperzero/doxygen/infrared_file_format.html)

For another dataset, use the [New World signal explorer template](../../templates/signal-explorer/).
