const express = require("express");
const session = require("express-session");
const bodyParser = require("body-parser");
const bcrypt = require("bcrypt");
const admin = require("firebase-admin");

const serviceAccount = require("./serviceAccountKey.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const db = admin.firestore();

const app = express();

app.set("view engine", "ejs");
app.use(bodyParser.urlencoded({ extended: true }));

app.use(
  session({
    secret: "secretkey",
    resave: false,
    saveUninitialized: true,
  })
);

/* ================= HOME ================= */
app.get("/", (req, res) => {
  res.redirect("/login");
});

/* ================= SIGNUP ================= */
app.get("/signup", (req, res) => {
  res.render("signup");
});

app.post("/signup", async (req, res) => {
  const { username, email, password } = req.body;

  try {
    // Check duplicate email
    const snapshot = await db.collection("users")
      .where("email", "==", email)
      .get();

    if (!snapshot.empty) {
      return res.send("Email already exists!");
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await db.collection("users").add({
      username,
      email,
      password: hashedPassword,
    });

    res.redirect("/login");

  } catch (error) {
    console.log(error);
    res.send("Signup error");
  }
});

/* ================= LOGIN ================= */
app.get("/login", (req, res) => {
  res.render("login");
});

app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    const snapshot = await db.collection("users")
      .where("email", "==", email)
      .get();

    if (snapshot.empty) {
      return res.send("User not found");
    }

    const userDoc = snapshot.docs[0];
    const user = userDoc.data();

    const match = await bcrypt.compare(password, user.password);

    if (!match) {
      return res.send("Invalid password");
    }

    req.session.user = user;
    res.redirect("/dashboard");

  } catch (error) {
    console.log(error);
    res.send("Login error");
  }
});
/* ================= SHOES PAGE ================= */
app.get("/shoes", (req, res) => {
  if (!req.session.user) {
    return res.redirect("/login");
  }

    const shoes = [
    { brand: "Nivia", name: "Carbonite 7.0", price: 651, rating: 4.2, img: "https://m.media-amazon.com/images/I/71dEY4Neo3L._UY695_.jpg" },
    { brand: "Nivia", name: "Encounter 11", price: 749, rating: 4.3, img: "https://m.media-amazon.com/images/I/71VNQhTslhL._SY625_.jpg" },
    { brand: "Nivia", name: "Pro Encounter", price: 999, rating: 4.1, img: "https://m.media-amazon.com/images/I/61utX8kBDlL._SY695_.jpg" },
    { brand: "Nivia", name: "Carbonite Kids", price: 699, rating: 4.0, img: "https://m.media-amazon.com/images/I/61CkMZyQ2JL._SY695_.jpg" },
    { brand: "Nivia", name: "Carbonite Pro", price: 899, rating: 4.0, img: "https://m.media-amazon.com/images/I/71WbV0x9wRL._SY695_.jpg" },
    { brand: "Graftex", name: "CR7 Junior", price: 759, rating: 3.6, img: "https://m.media-amazon.com/images/I/61L5QgPvgqL._SY695_.jpg" },
    { brand: "Golazo", name: "MXPO Boys", price: 575, rating: 3.8, img: "https://m.media-amazon.com/images/I/61x7N4V0GML._SY695_.jpg" },
    { brand: "Nivia", name: "Airstrike Kids", price: 859, rating: 3.7, img: "https://m.media-amazon.com/images/I/61v8mA9bYzL._SY695_.jpg" },
    { brand: "Nivia", name: "Encounter Men", price: 734, rating: 4.0, img: "https://m.media-amazon.com/images/I/71R3z1zZpUL._SY695_.jpg" },
    { brand: "Nivia", name: "Encounter Kids", price: 812, rating: 4.0, img: "https://m.media-amazon.com/images/I/61WbK5sQwAL._SY695_.jpg" }
  ];


  res.render("shoes", { shoes, user: req.session.user });
});


/* ================= DASHBOARD ================= */
app.get("/dashboard", (req, res) => {
  if (!req.session.user) {
    return res.redirect("/login");
  }

  res.render("dashboard", { user: req.session.user });
});
app.get("/profile", (req, res) => {
  if (!req.session.user) return res.redirect("/login");
  res.render("profile", { user: req.session.user });
});

app.get("/orders", (req, res) => {
  if (!req.session.user) return res.redirect("/login");
  res.send("Orders page coming soon...");
});

app.get("/cart", (req, res) => {
  if (!req.session.user) return res.redirect("/login");
  res.send("Cart page coming soon...");
});



/* ================= LOGOUT ================= */
app.get("/logout", (req, res) => {
  req.session.destroy();
  res.redirect("/login");
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
