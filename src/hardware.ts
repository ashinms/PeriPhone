type SensorNode = { Text?: string; Value?: string; Children?: SensorNode[] };

function walk(node: SensorNode, result: { cpu?: number; gpu?: number }) {
  const label = `${node.Text || ""} ${node.Value || ""}`.toLowerCase();
  const match = node.Value?.match(/(-?\d+(?:\.\d+)?)\s*°c/i);
  if (match) {
    const value = Number(match[1]);
    if (value > 1 && (label.includes("temperature") || label.includes("temp"))) {
      if (label.includes("gpu") && result.gpu === undefined) result.gpu = value;
      else if (result.cpu === undefined) result.cpu = value;
    }
  }
  node.Children?.forEach((child) => walk(child, result));
}

export async function readHardwareTemperatures() {
  try {
    const response = await fetch("http://127.0.0.1:8085/data.json", { cache: "no-store" });
    if (!response.ok) return {};
    const result: { cpu?: number; gpu?: number } = {};
    walk(await response.json(), result);
    return result;
  } catch { return {}; }
}
