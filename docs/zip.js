// A small UTF-8 ZIP writer. The client limits each batch to 20 MB of plain text.
(function (scope) {
  "use strict";
  const table = Uint32Array.from({ length: 256 }, (_, x) => {
    for (let i = 0; i < 8; i++) x = (x >>> 1) ^ (x & 1 ? 0xedb88320 : 0);
    return x;
  });
  function crc(data) {
    let value = 0xffffffff;
    for (const byte of data)
      value = table[(value ^ byte) & 255] ^ (value >>> 8);
    return (value ^ 0xffffffff) >>> 0;
  }
  function fields(...entries) {
    const bytes = [];
    for (const [size, value] of entries) {
      for (let i = 0; i < size; i++) bytes.push((value >>> (8 * i)) & 255);
    }
    return new Uint8Array(bytes);
  }
  const encoder = new TextEncoder();
  function zip(files) {
    const body = [],
      central = [];
    let offset = 0,
      length = 0;
    for (const [name, text] of files) {
      if (!name || /[/\\:\0]/.test(name) || name.startsWith("."))
        throw new Error("name");
      const n = encoder.encode(name),
        data = encoder.encode(text);
      const common = [
        [2, 20],
        [2, 0x800],
        [2, 0],
        [2, 0],
        [2, 33],
        [4, crc(data)],
        [4, data.length],
        [4, data.length],
        [2, n.length],
        [2, 0],
      ];
      const local = fields([4, 0x04034b50], ...common);
      const entry = fields(
        [4, 0x02014b50],
        [2, 20],
        ...common,
        [2, 0],
        [2, 0],
        [2, 0],
        [4, 0],
        [4, offset],
      );
      body.push(local, n, data);
      central.push(entry, n);
      offset += local.length + n.length + data.length;
      length += entry.length + n.length;
    }
    const end = fields(
      [4, 0x06054b50],
      [2, 0],
      [2, 0],
      [2, files.length],
      [2, files.length],
      [4, length],
      [4, offset],
      [2, 0],
    );
    return new Blob([...body, ...central, end], { type: "application/zip" });
  }
  if (typeof module !== "undefined" && module.exports) module.exports = zip;
  else scope.cueZip = zip;
})(globalThis);
