document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".flash").forEach((item) => {
    setTimeout(() => { item.style.opacity = "0"; item.style.transform = "translateY(-8px)"; }, 3500);
    setTimeout(() => item.remove(), 4100);
  });
});
