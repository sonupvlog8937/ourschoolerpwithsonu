export const removeSignatureBackground = async (file) => {
  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Could not read the signature image."));
    reader.readAsDataURL(file);
  });
  const image = await new Promise((resolve, reject) => {
    const element = new Image();
    element.onload = () => resolve(element);
    element.onerror = () => reject(new Error("Could not open the signature image."));
    element.src = dataUrl;
  });

  const scale = Math.min(1, 1200 / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("Could not process the signature image.");

  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
  const { data } = imageData;
  const pixelCount = canvas.width * canvas.height;
  let transparentPixels = 0;
  for (let offset = 3; offset < data.length; offset += 4) {
    if (data[offset] <= 10) transparentPixels += 1;
  }
  if (transparentPixels > pixelCount * 0.4) {
    return { preview: dataUrl, file };
  }

  const edgeSize = Math.max(1, Math.round(Math.min(canvas.width, canvas.height) * 0.04));
  const sampleStep = Math.max(1, Math.floor(Math.max(canvas.width, canvas.height) / 300));
  const colorBuckets = new Map();
  for (let y = 0; y < canvas.height; y += sampleStep) {
    for (let x = 0; x < canvas.width; x += sampleStep) {
      if (x >= edgeSize && x < canvas.width - edgeSize && y >= edgeSize && y < canvas.height - edgeSize) continue;
      const offset = (y * canvas.width + x) * 4;
      if (data[offset + 3] < 200) continue;
      const key = `${data[offset] >> 4},${data[offset + 1] >> 4},${data[offset + 2] >> 4}`;
      const bucket = colorBuckets.get(key) || { count: 0, red: 0, green: 0, blue: 0 };
      bucket.count += 1;
      bucket.red += data[offset];
      bucket.green += data[offset + 1];
      bucket.blue += data[offset + 2];
      colorBuckets.set(key, bucket);
    }
  }
  const background = [...colorBuckets.values()].sort((a, b) => b.count - a.count)[0];
  if (!background) throw new Error("Could not detect the signature image background.");
  const backgroundColor = [
    background.red / background.count,
    background.green / background.count,
    background.blue / background.count,
  ];

  let inkRed = 0;
  let inkGreen = 0;
  let inkBlue = 0;
  let inkCount = 0;
  let darkestDistance = -1;
  let darkestPixel = [0, 0, 0];
  for (let pixel = 0; pixel < pixelCount; pixel += 1) {
    const offset = pixel * 4;
    if (data[offset + 3] === 0) continue;
    const red = data[offset];
    const green = data[offset + 1];
    const blue = data[offset + 2];
    const distance = Math.hypot(
      red - backgroundColor[0],
      green - backgroundColor[1],
      blue - backgroundColor[2]
    );
    if (distance > darkestDistance) {
      darkestDistance = distance;
      darkestPixel = [red, green, blue];
    }
    if (distance > 95 && data[offset + 3] > 200) {
      inkRed += red;
      inkGreen += green;
      inkBlue += blue;
      inkCount += 1;
    }
  }
  if (!inkCount && darkestDistance <= 0) {
    throw new Error("Could not detect signature strokes in this image.");
  }
  const inkColor = inkCount
    ? [inkRed / inkCount, inkGreen / inkCount, inkBlue / inkCount]
    : darkestPixel;
  const direction = backgroundColor.map((color, channel) => color - inkColor[channel]);
  const directionLength = direction.reduce((sum, value) => sum + value * value, 0);
  if (directionLength < 100) throw new Error("Could not separate the signature from its background.");

  let left = canvas.width;
  let top = canvas.height;
  let right = -1;
  let bottom = -1;
  for (let pixel = 0; pixel < pixelCount; pixel += 1) {
    const offset = pixel * 4;
    if (data[offset + 3] === 0) continue;
    const alpha = direction.reduce(
      (sum, value, channel) => sum + (backgroundColor[channel] - data[offset + channel]) * value,
      0
    ) / directionLength;
    const resolvedAlpha = Math.max(0, Math.min(1, alpha));
    if (resolvedAlpha < 0.12) {
      data[offset + 3] = 0;
      continue;
    }

    data[offset] = Math.round(inkColor[0]);
    data[offset + 1] = Math.round(inkColor[1]);
    data[offset + 2] = Math.round(inkColor[2]);
    data[offset + 3] = Math.round(data[offset + 3] * resolvedAlpha);
    const x = pixel % canvas.width;
    const y = Math.floor(pixel / canvas.width);
    left = Math.min(left, x);
    top = Math.min(top, y);
    right = Math.max(right, x);
    bottom = Math.max(bottom, y);
  }
  if (right < left || bottom < top) throw new Error("Could not detect signature strokes in this image.");

  const padding = Math.max(3, Math.round(Math.min(canvas.width, canvas.height) * 0.025));
  left = Math.max(0, left - padding);
  top = Math.max(0, top - padding);
  right = Math.min(canvas.width - 1, right + padding);
  bottom = Math.min(canvas.height - 1, bottom + padding);
  context.putImageData(imageData, 0, 0);
  const output = document.createElement("canvas");
  output.width = right - left + 1;
  output.height = bottom - top + 1;
  const outputContext = output.getContext("2d");
  if (!outputContext) throw new Error("Could not prepare the transparent signature image.");
  outputContext.putImageData(context.getImageData(left, top, output.width, output.height), 0, 0);

  const transparentDataUrl = output.toDataURL("image/png");
  const blob = await new Promise((resolve) => output.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("Could not create the transparent signature image.");
  const fileName = file.name.replace(/\.[^.]+$/, "") || "principal-signature";
  return {
    preview: transparentDataUrl,
    file: new File([blob], `${fileName}-transparent.png`, { type: "image/png" }),
  };
};
