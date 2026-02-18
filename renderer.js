const toppings = document.querySelectorAll(".topping");
const parfaitArea = document.getElementById("parfait-area");
const resetBtn = document.getElementById("resetBtn");
const undoBtn = document.getElementById("undoBtn");
const rotateBtn = document.getElementById("rotateBtn");
const rotateSlider = document.getElementById("rotateSlider");
const sizeSlider = document.getElementById("sizeSlider");
const deleteBtn = document.getElementById("deleteBtn");
const finishBtn = document.getElementById("finishBtn");
const bringForwardBtn = document.getElementById("bringForwardBtn");
const sendBackwardBtn = document.getElementById("sendBackwardBtn");


let selectedTopping = null;

// Click topping to add a clone
toppings.forEach(topping => {
  topping.addEventListener("click", () => {
    const clone = topping.cloneNode(true);
    clone.classList.add("draggable");

    clone.style.left = "120px";
    clone.style.top = "300px";
    clone.style.zIndex = Date.now();

    clone.dataset.rotation = "0";
    clone.dataset.scale = "0.8";

    makeDraggable(clone);
    applyTransform(clone);

    clone.addEventListener("mousedown", () => {
      document
        .querySelectorAll(".selected")
        .forEach(el => el.classList.remove("selected"));

      clone.classList.add("selected");
      selectedTopping = clone;

      // 🔄 Sync slider to this topping
      rotateSlider.value = clone.dataset.rotation;
      sizeSlider.value = clone.dataset.scale;
    });

    parfaitArea.appendChild(clone);
  });
});

// Undo last topping
undoBtn.addEventListener("click", () => {
  const layers = parfaitArea.querySelectorAll(".draggable");
  if (layers.length > 0) {
    layers[layers.length - 1].remove();
  }
});

// Reset parfait
resetBtn.addEventListener("click", () => {
  const draggedToppings = parfaitArea.querySelectorAll(".draggable");
  draggedToppings.forEach(topping => topping.remove());
});

// Drag behavior + bring to front
function makeDraggable(element) {
  let offsetX = 0;
  let offsetY = 0;
  let isDragging = false;

  element.addEventListener("mousedown", (e) => {
    isDragging = true;
    offsetX = e.offsetX;
    offsetY = e.offsetY;

    // 🔄 Bring to front when clicked
    element.style.zIndex = Date.now();
  });

  document.addEventListener("mousemove", (e) => {
    if (!isDragging) return;

    const rect = parfaitArea.getBoundingClientRect();
    element.style.left = e.clientX - rect.left - offsetX + "px";
    element.style.top = e.clientY - rect.top - offsetY + "px";
  });

  document.addEventListener("mouseup", () => {
    isDragging = false;
  });
}
function applyTransform(element) {
  const rotation = element.dataset.rotation || 0;
  const scale = element.dataset.scale || 1;

  element.style.transform = `rotate(${rotation}deg) scale(${scale})`;
}
//rotate button
/*rotateBtn.addEventListener("click", () => {
  if (!selectedTopping) return;

  let currentRotation = parseInt(selectedTopping.dataset.rotation);
  currentRotation += 15;

  selectedTopping.dataset.rotation = currentRotation;
  selectedTopping.style.transform = `rotate(${currentRotation}deg)`;
});*/
// Bring selected topping forward
bringForwardBtn.addEventListener("click", () => {
  if (!selectedTopping) return;

  let z = parseInt(selectedTopping.style.zIndex) || 0;
  z += 1; // move forward
  selectedTopping.style.zIndex = z;
});

// Send selected topping backward
sendBackwardBtn.addEventListener("click", () => {
  if (!selectedTopping) return;

  let z = parseInt(selectedTopping.style.zIndex) || 0;
  z -= 1; // move backward
  selectedTopping.style.zIndex = z;
});
document.addEventListener("keydown", (e) => {
  if (!selectedTopping) return;

  let z = parseInt(selectedTopping.style.zIndex) || 0;

  if (e.key === "ArrowUp") {
    z += 1; // bring forward
    selectedTopping.style.zIndex = z;
    e.preventDefault();
  } else if (e.key === "ArrowDown") {
    z -= 1; // send backward
    selectedTopping.style.zIndex = z;
    e.preventDefault();
  }
});
//rotate slicder
rotateSlider.addEventListener("input", () => {
  if (!selectedTopping) return;

  selectedTopping.dataset.rotation = rotateSlider.value;
  applyTransform(selectedTopping);
});
// 🌟 Rotate selected topping with Left/Right arrow keys
document.addEventListener("keydown", (e) => {
  if (!selectedTopping) return;

  let rotation = parseFloat(selectedTopping.dataset.rotation) || 0;
  const step = 15; // degrees per key press

  if (e.key === "ArrowRight") {
    rotation += step; // clockwise
  } else if (e.key === "ArrowLeft") {
    rotation -= step; // counterclockwise
  } else {
    return; // exit if other key
  }

  e.preventDefault(); // prevent scrolling

  // Save and apply rotation
  selectedTopping.dataset.rotation = rotation;
  applyTransform(selectedTopping);
});
sizeSlider.addEventListener("input", () => {
  if (!selectedTopping) return;

  const scale = sizeSlider.value;
  selectedTopping.dataset.scale = scale;

  applyTransform(selectedTopping);
});
let lastWheelTime = 0;
// 🌟 Scale selected topping with pinch gesture (Ctrl + trackpad)
document.addEventListener("wheel", (e) => {
  if (!selectedTopping) return;

  // Only handle trackpad pinch gestures, not normal scroll
  const now = Date.now();
  if (now - lastWheelTime < 10) return; // simple throttle
  lastWheelTime = now;

  // Check if the event looks like a pinch (small deltaX, deltaY)
  // Most browsers report pinch as a wheel event with deltaMode = 0 (pixels)
  if (Math.abs(e.deltaY) < 0.5 && Math.abs(e.deltaX) < 0.5) return;

  e.preventDefault(); // Prevent page zoom

  let scale = parseFloat(selectedTopping.dataset.scale) || 1;
  const step = 0.05;

  if (e.deltaY < 0) {
    // Pinch out → increase size
    scale += step;
  } else if (e.deltaY > 0) {
    // Pinch in → decrease size
    scale -= step;
  }

  // Clamp scale
  scale = Math.min(Math.max(scale, 0.3), 3);

  selectedTopping.dataset.scale = scale;
  sizeSlider.value = scale; // keep slider in sync
  applyTransform(selectedTopping);
});
// Pinch-to-zoom on trackpad for selected topping
parfaitArea.addEventListener("wheel", (e) => {
  if (!selectedTopping) return;

  // Only handle pinch (usually ctrlKey is true)
  if (!e.ctrlKey) return;

  e.preventDefault(); // Prevent browser zoom

  let scale = parseFloat(selectedTopping.dataset.scale) || 1;
  const step = 0.05;

  // e.deltaY < 0 means pinch out (zoom in)
  if (e.deltaY < 0) {
    scale += step;
  } else {
    scale -= step;
  }

  // Clamp scale
  scale = Math.min(Math.max(scale, 0.3), 3);

  selectedTopping.dataset.scale = scale;
  sizeSlider.value = scale; // keep slider synced
  applyTransform(selectedTopping);
}, { passive: false });

deleteBtn.addEventListener("click", () => {
  if (!selectedTopping) return;

  selectedTopping.remove();
  selectedTopping = null;
});
finishBtn.addEventListener("click", () => {
  saveParfaitState();
  const rect = parfaitArea.getBoundingClientRect();

  html2canvas(parfaitArea ,{ backgroundColor: null, useCORS: true,
    // 🔒 LOCK dimensions to the visible parfait area
    width: rect.width,
    height: rect.height,
    scale: 1
   }).then(canvas => {
    sessionStorage.setItem(
      "parfaitImage",
      canvas.toDataURL("image/png")
    );

                             // window.location.href = "finished.html";
    // 🆕 Open finished page in new tab
   window.open("finished.html", "_blank");
  });
});




function saveParfaitState() {
  const toppings = [];

  document.querySelectorAll(".draggable").forEach(t => {
    toppings.push({
      src: t.src,
      left: t.style.left,
      top: t.style.top,
      rotation: t.dataset.rotation,
      scale: t.dataset.scale,
      zIndex: t.style.zIndex
    });
  });

  sessionStorage.setItem("parfaitState", JSON.stringify(toppings));
}

