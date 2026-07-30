/** Generic parser for "Label: value" formatted AI responses, used by Video Studio (and reusable elsewhere). */
export function parseLabelledSections(text: string, labelMap: Record<string, string>): Record<string, string> {
  const result: Record<string, string> = {};
  const lines = text.split("\n");
  let currentKey: string | null = null;
  let buffer: string[] = [];

  function flush() {
    if (currentKey && buffer.length) result[currentKey] = buffer.join("\n").trim();
    buffer = [];
  }

  for (const line of lines) {
    const match = line.match(/^\s*\**([a-zA-Z0-9 /-]+?)\**\s*:\s*(.*)$/);
    const label = match?.[1]?.toLowerCase().trim();
    const key = label ? labelMap[label] : undefined;
    if (key) {
      flush();
      currentKey = key;
      if (match![2]) buffer.push(match![2]);
    } else if (currentKey) {
      buffer.push(line);
    }
  }
  flush();
  return result;
}
