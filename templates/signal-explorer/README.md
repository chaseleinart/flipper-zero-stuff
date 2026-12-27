# New World signal explorer template

Open [index.html](index.html) directly to try the standalone sample. The template links a radial Pulse Map, A/B waveform views, a shared cursor, decoded-field comparisons, and a filterable inventory. Both archive explorers embed the same [Pulse Map renderer and controls](pulse-map.js) so they can also open directly from disk.

## Make an explorer

Copy [sample.json](sample.json), replace its labels and entries, then run this command from this folder. It needs Python 3 and the standard library.

```sh
python3 build.py /path/to/dataset.json /path/to/signal-explorer.html
```

Open the generated HTML directly. Keep the original capture files and a project README beside it. The generated HTML embeds its dataset. Adding files to its folder does not regenerate the inventory.

| Field | Meaning |
| --- | --- |
| `title`, `label`, `description` | Interface text for the dataset |
| `recordings` | Optional URL-encoded relative directory prefix, including the trailing slash, for inventory links to files named in `file` |
| `file`, `name`, `kind` | File label, signal name, and either `raw` or `parsed` |
| `timings` for raw entries | Nonzero integer intervals in microseconds |
| `encoding` for raw entries | Omit for positive, alternating mark/space durations starting with a mark. Use `signed` when positive durations are marks and negative durations are spaces. |
| `gapUs` | Optional dataset-wide burst separator, 20,000 µs by default. A space this long or longer ends a burst and is excluded from its trace. |
| `frames` for raw entries | Optional explicit frame ranges as `{"start": 0, "end": 7}` objects. Indexes are zero-based and end-exclusive. If the dataset supplies frame ranges, the template offers selected frames and treats missing ranges as unavailable. |
| `frequency`, `duty` for raw entries | Optional stored carrier frequency in Hz and duty cycle in percent |
| `protocol`, `address`, `command` for parsed entries | Stored protocol label and hexadecimal display fields, without a `0x` prefix |

## Map and comparison

The map uses a shared time scale for its visible channels. A uses dots and B uses crosses. **A**, **B**, and **Both** change the map only. **Full captures** or **Selected bursts/frames** choose what it plots independently of the comparison waveforms. Burst boundaries are based on gaps, while explicit frame ranges come from the dataset. The cursor operates on the waveform time scale.

The template’s decoded field view displays saved hexadecimal values and highlights differing positions for matching protocol labels and equal-width fields. Decoded fields have no pulse plot without recorded timings. The Christmas tree project adds its own frame-candidate and consensus readouts for its Sub-GHz recordings. The infrared project adds a radial field view for decoded selections and uses gap-based burst boundaries for raw captures.

The archived HTML files and the standalone sample embed `pulse-map.js`. Keep their `shared-pulse-map` script blocks in sync with that source when editing the shared renderer.
