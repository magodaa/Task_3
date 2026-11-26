
class Student {
  #name;
  #grade1;
  #grade2;
  #grade3;
  #attendance;

  constructor(name, grade1, grade2, grade3, attendance) {

    this.name = name;
    this.grade1 = grade1;
    this.grade2 = grade2;
    this.grade3 = grade3;
    this.attendance = attendance;
  }

  static #validateScore(value, label) {
    if (value === null || value === undefined || String(value).trim() === "") {
      throw new Error(`حقل "${label}" فارغ، الرجاء إدخال قيمة.`);
    }
    const num = Number(value);
    if (Number.isNaN(num)) {
      throw new Error(`حقل "${label}" يجب أن يحتوي على رقم صحيح.`);
    }
    if (num < 0 || num > 100) {
      throw new Error(`قيمة "${label}" يجب أن تكون بين 0 و 100.`);
    }
    return num;
  }

  get name() { return this.#name; }
  set name(value) {
    if (typeof value !== "string" || value.trim() === "") {
      throw new Error("اسم الطالب فارغ، الرجاء إدخال الاسم.");
    }
    this.#name = value.trim();
  }

  get grade1() { return this.#grade1; }
  set grade1(value) { this.#grade1 = Student.#validateScore(value, "درجة المادة الأولى"); }

  get grade2() { return this.#grade2; }
  set grade2(value) { this.#grade2 = Student.#validateScore(value, "درجة المادة الثانية"); }

  get grade3() { return this.#grade3; }
  set grade3(value) { this.#grade3 = Student.#validateScore(value, "درجة المادة الثالثة"); }

  get attendance() { return this.#attendance; }
  set attendance(value) { this.#attendance = Student.#validateScore(value, "نسبة الحضور"); }

  // متوسط الدرجات الثلاث
  get average() {
    return (this.#grade1 + this.#grade2 + this.#grade3) / 3;
  }
}

const studentsList = [];

const nameInput = document.getElementById("studentName");
const grade1Input = document.getElementById("grade1");
const grade2Input = document.getElementById("grade2");
const grade3Input = document.getElementById("grade3");
const attendanceInput = document.getElementById("attendance");

const addBtn = document.getElementById("addBtn");
const mercyBtn = document.getElementById("mercyBtn");

const errorBox = document.getElementById("errorBox");
const studentsBox = document.getElementById("studentsBox");
const reportBox = document.getElementById("reportBox");

function escapeHTML(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function renderStudents() {
  const items = studentsList
    .map(
      (s) => `
      <li>
        <span>${escapeHTML(s.name)}</span>
        <span class="badge text-bg-secondary">المتوسط: ${s.average.toFixed(1)}</span>
      </li>`
    )
    .join("");
  studentsBox.innerHTML = `<ul>${items}</ul>`;
}

addBtn.onclick = function () {
  try {
    const student = new Student(
      nameInput.value,
      grade1Input.value,
      grade2Input.value,
      grade3Input.value,
      attendanceInput.value
    );

    studentsList.push(student);
    renderStudents();
    errorBox.textContent = "";

    nameInput.value = "";
    grade1Input.value = "";
    grade2Input.value = "";
    grade3Input.value = "";
    attendanceInput.value = "";
    nameInput.focus();
  } catch (error) {
    errorBox.textContent = error.message; 
  }
};

// الخطوة 4: لجنة الرأفة 
mercyBtn.onclick = function () {
  // Filter: المتوسط بين 40 و 49 (أقل من 50)
  const struggling = studentsList.filter((s) => s.average >= 40 && s.average < 50);

  // Map: إضافة 5 درجات رأفة لمتوسط كل طالب
  const adjusted = struggling.map((s) => ({
    name: s.name,
    oldAverage: s.average,
    newAverage: s.average + 5,
  }));

  // Reduce: مجموع المتوسطات الجديدة
  const total = adjusted.reduce((sum, s) => sum + s.newAverage, 0);

  // شرط منع القسمة على صفر
  const overallAverage = adjusted.length > 0 ? total / adjusted.length : 0;

  if (adjusted.length === 0) {
    reportBox.innerHTML = `
      <div class="report">
        <h3>تقرير لجنة الرأفة</h3>
        <p class="mb-0">لا يوجد طلاب متعثرون (متوسط بين 40 و 49) حالياً.</p>
      </div>`;
    return;
  }

  const namesHTML = adjusted
    .map(
      (s) =>
        `<li>${escapeHTML(s.name)}: ${s.oldAverage.toFixed(1)} ← ${s.newAverage.toFixed(1)}</li>`
    )
    .join("");

  reportBox.innerHTML = `
    <div class="report">
      <h3>تقرير لجنة الرأفة</h3>
      <p>عدد الطلاب المتعثرين: <strong>${adjusted.length}</strong></p>
      <p class="mb-1">الأسماء (المتوسط قبل ← بعد الرأفة):</p>
      <ul>${namesHTML}</ul>
      <p class="mb-0">المتوسط العام بعد الرأفة: <strong>${overallAverage.toFixed(2)}</strong></p>
    </div>`;
};
