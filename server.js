import express from "express";
import path from "path";
import { fileURLToPath } from "url";

const app = express();
const PORT = process.env.PORT || 3000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

app.use(express.static("public"));
app.use("/images", express.static("images"));
app.use(express.urlencoded({ extended: true }));

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.set("logs", path.join(__dirname, "logs"));

app.locals.siteTitle = "Charly's Nutrition Tracker";

app.get("/", (req, res) => {
    res.render("home", { pageTitle: "Charly's Nutrition Tracker", activePage: "home" });
});

app.get("/nutritionFacts", (req, res) => {
  const factlable = ["/images/Broccoli.jpg", "/images/Cheddar.jpg", "/images/Chicken.jpg"];
  res.render("nutritionFacts", { pageTitle: "Nutrition_Facts", activePage: "nutritionFacts", items: factlable });
});

app.get("/nutritionLog", (req, res) => {
  const logday = ["Oct 1st 2025", "Oct 2nd 2025", "Oct 3rd 2025"];
  res.render("nutritionLog", { pageTitle: "Nutrition_Log", activePage: "nutritionLog", items: logday });
});

app.get(
  "/demo-error",
  asyncHandler(async (req, res) => {
    // Simulate async failure
    await new Promise((_, reject) => setTimeout(() => reject(new Error("Async boom!")), 200));
    res.render("500", { pageTitle: "Server Error",
    url: req.originalUrl});
  })
);

app.use((err, req, res, next) => {
  const isProd = process.env.NODE_ENV === "production";
  const status = err.status || 500;

  // Example: basic console logging
  console.error(`[ERROR] ${status} ${req.method} ${req.url}`, err.message);

  // Only show stack when NOT in production
  res.status(status).render("500", {
    pageTitle: "Server Error", activePage: "500" ,
    message: err.message || "Go ahead and try one of our other pages while we clean this up.",
    stack: isProd ? null : err.stack
  });
});

app.use((req, res) => {
  res.status(404).render("404", { pageTitle: "Not Found",
    url: req.originalUrl, activePage: "404" });
});

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
