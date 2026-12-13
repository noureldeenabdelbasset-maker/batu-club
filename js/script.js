/* =====================================================
   ملف الجافاسكربت (بسيط ومقسم لأجزاء)
   كل جزء بيشتغل في صفحته بس: لو العنصر مش موجود في الصفحة بيتخطاه
   ===================================================== */


/* ---------- 1) زر القائمة في الموبايل (كل الصفحات) ---------- */
var menuButton = document.getElementById("menuButton"); // نجيب الزر
var menu = document.getElementById("menu"); // نجيب القائمة

menuButton.onclick = function () { // لما الزائر يضغط على الزر
  menu.classList.toggle("open"); // نظهر القائمة لو مخفية، ونخفيها لو ظاهرة
};


/* ---------- 2) أزرار تسجيل الحضور (صفحة الفعاليات) ---------- */
var registerButtons = document.querySelectorAll(".register-button"); // كل أزرار التسجيل

for (var i = 0; i < registerButtons.length; i++) { // نلف على كل زر
  registerButtons[i].onclick = function () { // لما يضغط على زر
    if (this.classList.contains("done")) { // لو متسجل قبل كده
      this.classList.remove("done"); // نشيل لون التسجيل
      this.textContent = "سجّل حضورك"; // نرجع الكلام الأصلي
    } else { // لو لسه مسجلش
      this.classList.add("done"); // نضيف لون التسجيل
      this.textContent = "✓ تم التسجيل"; // نغير الكلام
    }
  };
}


/* ---------- 3) المكتبة: بحث + فلتر + حجز ---------- */
var searchInput = document.getElementById("searchInput"); // خانة البحث
var categorySelect = document.getElementById("categorySelect"); // قائمة التصنيف
var myBooks = document.getElementById("myBooks"); // قائمة الكتب المحجوزة

if (searchInput) { // لو إحنا في صفحة المكتبة

  // الكتب المحجوزة بتتحفظ في المتصفح (localStorage)
  // ملحوظة: فريق الباك إند هيبدل ده بحفظ في قاعدة بيانات على السيرفر
  var reserved = JSON.parse(localStorage.getItem("reservedBooks")) || [];

  // دالة بتخفي الكتب اللي مش مطابقة للبحث أو التصنيف
  function filterBooks() {
    var text = searchInput.value.toLowerCase(); // الكلمة اللي كتبها الزائر
    var category = categorySelect.value; // التصنيف المختار
    var books = document.querySelectorAll(".book"); // كل الكتب

    for (var i = 0; i < books.length; i++) { // نلف على كل كتاب
      var title = books[i].querySelector(".book-title").textContent; // اسم الكتاب
      var author = books[i].querySelector(".book-author").textContent; // اسم المؤلف
      var bookCategory = books[i].getAttribute("data-category"); // تصنيف الكتاب

      var matchText = (title + author).toLowerCase().indexOf(text) !== -1; // هل الكلمة موجودة؟
      var matchCategory = category === "الكل" || category === bookCategory; // هل التصنيف مطابق؟

      if (matchText && matchCategory) {
        books[i].classList.remove("hidden"); // نظهر الكتاب
      } else {
        books[i].classList.add("hidden"); // نخفي الكتاب
      }
    }
  }

  searchInput.oninput = filterBooks; // الفلتر يشتغل مع كل حرف
  categorySelect.onchange = filterBooks; // الفلتر يشتغل لما يغير التصنيف

  // دالة بتعرض قائمة الكتب المحجوزة
  function showReserved() {
    myBooks.innerHTML = ""; // نفضي القائمة

    if (reserved.length === 0) { // لو مفيش حجوزات
      myBooks.innerHTML = "<li>لم تحجز أي كتاب بعد.</li>";
    }

    for (var i = 0; i < reserved.length; i++) { // نضيف كل كتاب محجوز
      var li = document.createElement("li"); // عنصر جديد في القائمة
      li.textContent = reserved[i]; // اسم الكتاب
      myBooks.appendChild(li); // نضيفه للقائمة
    }
  }

  // نظبط أزرار الحجز
  var reserveButtons = document.querySelectorAll(".reserve-button"); // كل أزرار الحجز

  for (var j = 0; j < reserveButtons.length; j++) {
    var bookTitle = reserveButtons[j].getAttribute("data-title"); // اسم الكتاب بتاع الزر

    if (reserved.indexOf(bookTitle) !== -1) { // لو الكتاب محجوز من قبل
      reserveButtons[j].classList.add("done"); // نلون الزر
      reserveButtons[j].textContent = "إلغاء الحجز"; // نغير الكلام
    }

    reserveButtons[j].onclick = function () { // لما يضغط على الحجز
      var title = this.getAttribute("data-title"); // اسم الكتاب
      var position = reserved.indexOf(title); // مكانه في القائمة (-1 يعني مش موجود)

      if (position === -1) { // لو مش محجوز
        reserved.push(title); // نضيفه للحجوزات
        this.classList.add("done");
        this.textContent = "إلغاء الحجز";
      } else { // لو محجوز
        reserved.splice(position, 1); // نشيله من الحجوزات
        this.classList.remove("done");
        this.textContent = "احجز الكتاب";
      }

      localStorage.setItem("reservedBooks", JSON.stringify(reserved)); // نحفظ في المتصفح
      showReserved(); // نحدث القائمة
    };
  }

  showReserved(); // نعرض القائمة أول ما الصفحة تفتح

  // نموذج اقتراح كتاب
  document.getElementById("suggestForm").onsubmit = function (event) {
    event.preventDefault(); // نمنع الصفحة من إعادة التحميل
    alert("شكراً! تم إرسال اقتراحك لأمين المكتبة");
    this.reset(); // نفضي النموذج
  };
}


/* ---------- 4) المسابقات: سباق القراءة ---------- */
var raceForm = document.getElementById("raceForm"); // نموذج تسجيل الصفحات

if (raceForm) { // لو إحنا في صفحة المسابقات

  var goal = 5000; // هدف النادي الشهري (صفحات)
  var readings = JSON.parse(localStorage.getItem("readings")) || []; // التسجيلات المحفوظة

  // دالة بتحسب وتعرض لوحة المتصدرين وشريط التقدم
  function showRace() {
    var totals = {}; // مجموع صفحات كل شخص
    var allPages = 0; // مجموع صفحات الكل

    for (var i = 0; i < readings.length; i++) {
      var name = readings[i].name;
      totals[name] = (totals[name] || 0) + readings[i].pages; // نجمع صفحات نفس الشخص
      allPages = allPages + readings[i].pages; // نجمع صفحات الكل
    }

    // نرتب الأسماء من الأكتر صفحات للأقل
    var names = Object.keys(totals).sort(function (a, b) {
      return totals[b] - totals[a];
    });

    var body = document.getElementById("raceBody");
    body.innerHTML = ""; // نفضي الجدول

    if (names.length === 0) {
      body.innerHTML = "<tr><td colspan='3'>كن أول المشاركين!</td></tr>";
    }

    for (var j = 0; j < names.length && j < 10; j++) { // أول 10 بس
      var row = document.createElement("tr"); // صف جديد
      var cells = [j + 1, names[j], totals[names[j]]]; // الترتيب والاسم والصفحات

      for (var k = 0; k < cells.length; k++) {
        var cell = document.createElement("td"); // خلية جديدة
        cell.textContent = cells[k]; // textContent آمن لو حد كتب كود في الاسم
        row.appendChild(cell);
      }
      body.appendChild(row);
    }

    var percent = Math.min(100, (allPages / goal) * 100); // نسبة التقدم (مش أكتر من 100)
    document.getElementById("progressBar").style.width = percent + "%";
    document.getElementById("progressText").textContent = allPages + " من " + goal + " صفحة";
  }

  raceForm.onsubmit = function (event) {
    event.preventDefault(); // نمنع إعادة تحميل الصفحة

    readings.push({
      name: document.getElementById("raceName").value.trim(), // الاسم
      pages: Number(document.getElementById("racePages").value) // عدد الصفحات كرقم
    });

    localStorage.setItem("readings", JSON.stringify(readings)); // نحفظ
    raceForm.reset(); // نفضي النموذج
    showRace(); // نحدث الجدول
  };

  showRace(); // نعرض اللوحة أول ما الصفحة تفتح
}


/* ---------- 5) المسابقات: مسابقة المعرفة ---------- */
var quizBox = document.getElementById("quizBox"); // صندوق الأسئلة

if (quizBox) {

  // الأسئلة: question = السؤال، options = الاختيارات، answer = رقم الإجابة الصح (يبدأ من 0)
  var questions = [
    { question: "من هو مؤلف كتاب «الأيام»؟", options: ["نجيب محفوظ", "طه حسين", "توفيق الحكيم", "يوسف إدريس"], answer: 1 },
    { question: "من هو أول أديب عربي فاز بجائزة نوبل في الأدب؟", options: ["نجيب محفوظ", "طه حسين", "جبران خليل جبران", "أحمد شوقي"], answer: 0 },
    { question: "من هو مؤلف كتاب «المقدمة»؟", options: ["ابن سينا", "ابن رشد", "ابن خلدون", "الفارابي"], answer: 2 },
    { question: "من ترجم كتاب «كليلة ودمنة» إلى العربية؟", options: ["الجاحظ", "ابن المقفع", "المتنبي", "ابن بطوطة"], answer: 1 },
    { question: "الجامعات التكنولوجية في مصر أُنشئت بموجب القانون رقم:", options: ["49 لسنة 1972", "12 لسنة 2010", "72 لسنة 2019", "100 لسنة 2015"], answer: 2 },
    { question: "تقع جامعة برج العرب التكنولوجية في:", options: ["مدينة السادات", "6 أكتوبر", "مدينة برج العرب الجديدة - الإسكندرية", "دمياط الجديدة"], answer: 2 },
    { question: "من هو مؤلف رواية «عمارة يعقوبيان»؟", options: ["يوسف زيدان", "أحمد خالد توفيق", "إحسان عبد القدوس", "علاء الأسواني"], answer: 3 }
  ];

  var current = 0; // رقم السؤال الحالي
  var score = 0; // عدد الإجابات الصح

  // دالة بتعرض السؤال الحالي
  function showQuestion() {
    var q = questions[current];
    var html = "<p class='meta'>السؤال " + (current + 1) + " من " + questions.length + "</p>";
    html = html + "<h3 class='card-title'>" + q.question + "</h3>";

    for (var i = 0; i < q.options.length; i++) { // زر لكل اختيار
      html = html + "<button class='quiz-option' data-number='" + i + "'>" + q.options[i] + "</button>";
    }

    quizBox.innerHTML = html; // نعرض السؤال

    var options = quizBox.querySelectorAll(".quiz-option"); // أزرار الاختيارات
    for (var j = 0; j < options.length; j++) {
      options[j].onclick = function () { checkAnswer(this); };
    }
  }

  // دالة بتتأكد من الإجابة
  function checkAnswer(button) {
    var chosen = Number(button.getAttribute("data-number")); // الاختيار اللي ضغط عليه
    var right = questions[current].answer; // الإجابة الصح
    var options = quizBox.querySelectorAll(".quiz-option");

    for (var i = 0; i < options.length; i++) {
      options[i].disabled = true; // نقفل الأزرار
    }
    options[right].classList.add("correct"); // نلون الإجابة الصح بالأخضر

    if (chosen === right) {
      score = score + 1; // نزود النتيجة
    } else {
      button.classList.add("wrong"); // نلون إجابته الغلط بالأحمر
    }

    setTimeout(nextQuestion, 1200); // نستنى ثانية وشوية وننقل للسؤال اللي بعده
  }

  // دالة بتنقل للسؤال اللي بعده أو تعرض النتيجة
  function nextQuestion() {
    current = current + 1;

    if (current < questions.length) {
      showQuestion();
    } else {
      quizBox.innerHTML = "<h3 class='card-title'>🎉 نتيجتك: " + score + " من " + questions.length + "</h3>" +
        "<button class='button' id='again'>حاول مرة أخرى</button>";

      document.getElementById("again").onclick = function () {
        current = 0; // نرجع للسؤال الأول
        score = 0; // نصفر النتيجة
        showQuestion();
      };
    }
  }

  showQuestion(); // نعرض أول سؤال
}


/* ---------- 6) صفحة الانضمام ---------- */
var joinForm = document.getElementById("joinForm"); // نموذج الانضمام

if (joinForm) {
  joinForm.onsubmit = function (event) {
    event.preventDefault(); // نمنع إعادة تحميل الصفحة

    // الأعضاء بيتحفظوا في المتصفح (مؤقتاً) - الباك إند هيبدله بقاعدة بيانات
    var members = JSON.parse(localStorage.getItem("members")) || [];
    var studentId = document.getElementById("studentId").value;

    for (var i = 0; i < members.length; i++) { // نتأكد إن الرقم الجامعي مش متسجل قبل كده
      if (members[i].studentId === studentId) {
        alert("هذا الرقم الجامعي مسجّل من قبل");
        return; // نوقف هنا
      }
    }

    var code = "BATU-" + ("0000" + (members.length + 1)).slice(-4); // رقم العضوية مثل BATU-0001

    members.push({
      name: document.getElementById("fullName").value,
      studentId: studentId,
      phone: document.getElementById("phone").value,
      program: document.getElementById("program").value,
      committee: document.getElementById("committee").value,
      code: code
    });
    localStorage.setItem("members", JSON.stringify(members)); // نحفظ

    joinForm.hidden = true; // نخفي النموذج
    document.getElementById("joinDone").hidden = false; // نظهر رسالة النجاح
    document.getElementById("memberCode").textContent = code; // نكتب رقم العضوية
  };
}


/* ---------- 7) صفحة التواصل ---------- */
var contactForm = document.getElementById("contactForm"); // نموذج التواصل

if (contactForm) {
  contactForm.onsubmit = function (event) {
    event.preventDefault(); // نمنع إعادة تحميل الصفحة
    alert("تم إرسال رسالتك، سنرد عليك قريباً ✓");
    contactForm.reset(); // نفضي النموذج
  };
}
