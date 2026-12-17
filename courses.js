
import { auth, db } from "./firebase.js";

import {
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

import {
  doc,
  getDoc,
  collection,
  addDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

const form = document.getElementById("courseForm");
const courseType = document.getElementById("courseType");
const priceInput = document.getElementById("price");
const saveBtn = document.getElementById("saveBtn");
const message = document.getElementById("message");

let currentAdmin = null;

// Check administrator
onAuthStateChanged(auth, async (user) => {

  if (!user) {
    window.location.replace("./auth.html");
    return;
  }

  try {
    const adminRef = doc(db, "users", user.uid);
    const adminSnap = await getDoc(adminRef);

    if (!adminSnap.exists() ||
        adminSnap.data().role !== "admin") {

      message.textContent = "Access denied. Admin only.";
      form.hidden = true;
      return;
    }

    currentAdmin = user;

  } catch (error) {
    console.error(error);
    message.textContent = "Could not verify administrator.";
    form.hidden = true;
  }

});

// Enable price only for paid courses
courseType.addEventListener("change", () => {

  const paid = courseType.value === "paid";

  priceInput.disabled = !paid;
  priceInput.required = paid;

  if (!paid) {
    priceInput.value = "";
  }

});

// Save course
form.addEventListener("submit", async (event) => {

  event.preventDefault();

  if (!currentAdmin) {
    message.textContent = "Administrator verification required.";
    return;
  }

  const title = document.getElementById("title").value.trim();
  const category = document.getElementById("category").value;
  const description = document.getElementById("description").value.trim();
  const instructor = document.getElementById("instructor").value.trim();
  const image = document.getElementById("image").value.trim();

  const isFree = courseType.value === "free";
  const price = isFree ? 0 : Number(priceInput.value);

  if (!title || !category || !description || !instructor) {
    message.textContent = "Please complete all required fields.";
    return;
  }

  if (!isFree && (!Number.isFinite(price) || price <= 0)) {
    message.textContent = "Enter a valid paid course price.";
    return;
  }

  if (image) {
    try {
      const parsedImage = new URL(image);

      if (!["http:", "https:"].includes(parsedImage.protocol)) {
        throw new Error("Invalid image URL");
      }
    } catch {
      message.textContent = "Enter a valid HTTP or HTTPS image URL.";
      return;
    }
  }

  saveBtn.disabled = true;
  saveBtn.textContent = "Saving course...";
  message.textContent = "";

  try {

    await addDoc(collection(db, "courses"), {

      title,
      category,
      description,
      instructor,
      image,

      type: isFree ? "free" : "paid",
      isFree,
      price,
      currency: "ETB",

      status: "draft",

      createdBy: currentAdmin.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()

    });

    message.textContent =
      "Course saved successfully as a draft!";

    form.reset();

    priceInput.disabled = true;
    priceInput.required = false;

  } catch (error) {

    console.error("Course creation error:", error);

    message.textContent =
      "Could not save course: " + error.message;

  } finally {

    saveBtn.disabled = false;
    saveBtn.textContent = "Save Course as Draft";

  }

});
