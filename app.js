import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./config.js";

const $ = (id) => document.getElementById(id);
const localSurveyKey = "plhd_survey_v1";
const localQuizKey = "plhd_quiz_count_v1";
let surveyRows = JSON.parse(localStorage.getItem(localSurveyKey) || "[]");
let quizCount = Number(localStorage.getItem(localQuizKey) || 0);
let supabase = null;

if (SUPABASE_URL && SUPABASE_ANON_KEY) {
  try {
    const { createClient } = await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm");
    supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  } catch (error) {
    console.error("Không thể khởi tạo Supabase:", error);
  }
}

function toast(message) {
  const el = $("toast");
  el.textContent = message;
  el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 2600);
}
function navigate(page) {
  document.querySelectorAll(".page").forEach(el => el.classList.toggle("active", el.id === `page-${page}`));
  document.querySelectorAll(".nav-link").forEach(el => el.classList.toggle("active", el.dataset.page === page));
  $("main-nav").classList.remove("open");
  window.scrollTo({ top: 0, behavior: "smooth" });
}
document.querySelectorAll("[data-page]").forEach(btn => btn.addEventListener("click", () => navigate(btn.dataset.page)));
document.querySelectorAll("[data-go]").forEach(btn => btn.addEventListener("click", () => navigate(btn.dataset.go)));
$("menu-toggle").addEventListener("click", () => $("main-nav").classList.toggle("open"));

const laws = [
  ["Các hành vi bị nghiêm cấm", "Pháp luật nghiêm cấm các hành vi liên quan đến việc trồng cây có chứa chất ma túy; sản xuất, tàng trữ, vận chuyển, mua bán, tổ chức sử dụng trái phép chất ma túy và các hành vi khác được quy định tại pháp luật hiện hành."],
  ["Trách nhiệm của cá nhân", "Mỗi cá nhân cần chủ động tìm hiểu, chấp hành quy định pháp luật; tuyên truyền, vận động người thân và cộng đồng; thông tin cho cơ quan có thẩm quyền khi phát hiện dấu hiệu vi phạm."],
  ["Trách nhiệm của gia đình và nhà trường", "Gia đình, cơ sở giáo dục có vai trò phối hợp trong giáo dục, quản lý, hỗ trợ và xây dựng môi trường sống, học tập an toàn; tổ chức hoạt động tuyên truyền phù hợp với từng nhóm đối tượng."],
  ["Trách nhiệm của sinh viên", "Sinh viên cần chấp hành pháp luật; không tham gia hành vi trái pháp luật liên quan đến ma túy; chủ động bảo vệ bản thân, hỗ trợ bạn bè tiếp cận thông tin đúng và tìm kiếm trợ giúp khi cần."],
  ["Nguyên tắc khi xử lý tình huống", "Không tự ý thử, nếm, mở hoặc cất giữ vật phẩm nghi ngờ. Ưu tiên an toàn, không đối đầu với người có hành vi đe dọa và liên hệ người có trách nhiệm hoặc cơ quan chức năng."]
];
$("law-list").innerHTML = laws.map((x,i) => `<details class="accordion"><summary>${i+1}. ${x[0]}</summary><div class="accordion-body">${x[1]}</div></details>`).join("");

const awareness = [
  ["🧪","Ma túy tổng hợp","Có thể gây kích thích, rối loạn nhận thức và hành vi; tiềm ẩn nguy cơ tổn hại sức khỏe thể chất và tinh thần."],
  ["⚠️","Chất dạng cần sa tổng hợp","Các chất tổng hợp có tác động khó dự đoán, có thể gây ngộ độc và ảnh hưởng nghiêm trọng đến sức khỏe."],
  ["🔬","Chất hướng thần mới","Nhiều chất mới có thành phần và tác động phức tạp; thông tin nhận diện cần dựa trên nguồn chuyên môn đáng tin cậy."],
  ["📦","Chất bị ngụy trang","Chất cấm có thể bị che giấu trong vật phẩm hoặc sản phẩm không rõ nguồn gốc. Không thể xác định an toàn bằng mắt thường."]
];
$("awareness-list").innerHTML = awareness.map(x => `<article class="info-box"><div class="emoji">${x[0]}</div><b>${x[1]}</b><p>${x[2]}</p></article>`).join("");

const situations = [
  ["Bạn được mời thử một loại đồ uống không rõ nguồn gốc tại buổi tiệc.","Từ chối, không sử dụng đồ uống không rõ nguồn gốc, giữ an toàn cho bản thân và báo người tổ chức hoặc người có trách nhiệm nếu thấy dấu hiệu bất thường."],
  ["Một người bạn nhờ bạn cầm hộ gói đồ không rõ bên trong để giao cho người khác.","Không nhận giữ hoặc vận chuyển đồ vật không rõ nội dung. Nếu nghi ngờ liên quan đến chất cấm, không tự ý mở hoặc xử lý; thông báo cơ quan có thẩm quyền."],
  ["Bạn phát hiện bạn cùng phòng có biểu hiện bất thường sau khi sử dụng một chất lạ.","Ưu tiên an toàn và gọi cấp cứu 115 khi có dấu hiệu nguy hiểm; không để người đó ở một mình, không tự ý cho uống thuốc hoặc xử lý chất lạ."],
  ["Bạn bị người quen gây áp lực, đe dọa để tham gia vận chuyển hàng cấm.","Không tham gia, tìm nơi an toàn, lưu giữ thông tin liên quan nếu an toàn và báo cơ quan công an hoặc người có trách nhiệm."]
];
$("situations-list").innerHTML = situations.map((x,i) => `<details class="accordion"><summary>${i+1}. ${x[0]}</summary><div class="accordion-body"><b>Gợi ý xử lý:</b> ${x[1]}</div></details>`).join("");

const questions = [
  ["Luật Phòng, chống ma túy số 73/2021/QH14 có hiệu lực từ thời điểm nào?",["01/01/2021","01/01/2022","01/07/2022","01/01/2023"],1,"Luật có hiệu lực từ ngày 01/01/2022."],
  ["Khi được mời sử dụng chất lạ không rõ nguồn gốc, sinh viên nên làm gì?",["Thử một lượng nhỏ","Từ chối và rời khỏi tình huống nguy hiểm","Nhận để kiểm tra","Chuyển cho người khác"],1,"Không sử dụng chất lạ, chủ động bảo vệ bản thân."],
  ["Hành vi nào sau đây là hành vi cần nghiêm cấm?",["Tuyên truyền pháp luật","Tham gia hoạt động ngoại khóa","Tổ chức sử dụng trái phép chất ma túy","Báo tin cho cơ quan chức năng"],2,"Tổ chức sử dụng trái phép chất ma túy là hành vi bị nghiêm cấm."],
  ["Khi phát hiện dấu hiệu liên quan đến ma túy, cần làm gì?",["Tự ý điều tra","Đăng thông tin cá nhân lên mạng","Báo cơ quan có thẩm quyền","Im lặng trong mọi trường hợp"],2,"Cung cấp thông tin cho cơ quan có thẩm quyền khi cần thiết."],
  ["Có thể nhận diện chắc chắn ma túy chỉ qua màu sắc và hình dạng không?",["Có","Không","Chỉ với chất dạng bột","Chỉ với viên nén"],1,"Không thể xác định chất ma túy an toàn chỉ bằng quan sát."],
  ["Trách nhiệm phòng, chống ma túy thuộc về ai?",["Chỉ công an","Chỉ nhà trường","Chỉ gia đình","Toàn xã hội theo quy định pháp luật"],3,"Phòng, chống ma túy là trách nhiệm của cá nhân, gia đình, cơ quan và tổ chức theo quy định."],
  ["Khi bạn có biểu hiện nguy hiểm sau khi tiếp xúc chất lạ, nên làm gì?",["Để tự hồi phục","Gọi cấp cứu 115 và tìm hỗ trợ y tế","Cho dùng thuốc tùy ý","Để người đó một mình"],1,"Cần hỗ trợ y tế kịp thời, đặc biệt khi có dấu hiệu nguy hiểm."],
  ["Hành động nào thể hiện trách nhiệm của sinh viên?",["Cổ vũ sử dụng chất cấm","Nhận vận chuyển đồ vật không rõ nguồn gốc","Chủ động tìm hiểu pháp luật và tuyên truyền","Che giấu mọi hành vi vi phạm"],2,"Chủ động học tập và tuyên truyền là hành động tích cực."],
  ["Khi bị ép buộc tham gia vận chuyển chất cấm, nên làm gì?",["Đồng ý vì nể nang","Từ chối và tìm sự hỗ trợ an toàn","Nhận hàng nhưng không mở","Nhờ bạn làm thay"],1,"Không tham gia, tìm nơi an toàn và báo người có thẩm quyền."],
  ["Mục đích của tuyên truyền pháp luật về phòng, chống ma túy là gì?",["Chỉ để xử phạt","Nâng cao nhận thức, phòng ngừa và bảo vệ cộng đồng","Chỉ dành cho người vi phạm","Thay thế cơ quan chức năng"],1,"Tuyên truyền giúp nâng cao nhận thức và chủ động phòng ngừa."]
];
let qIndex = 0, qScore = 0, qSelected = false;
function renderQuestion() {
  const q = questions[qIndex];
  $("quiz-progress").textContent = `Câu ${qIndex+1}/${questions.length}`;
  $("quiz-number").textContent = `CÂU HỎI ${qIndex+1}`;
  $("quiz-question").textContent = q[0];
  $("quiz-score").textContent = `Đúng ${qScore}`;
  $("quiz-progress-bar").style.width = `${qIndex/questions.length*100}%`;
  $("quiz-feedback").textContent = "";
  $("quiz-next").classList.add("hidden");
  $("quiz-answers").innerHTML = q[1].map((a,i) => `<button class="answer" data-answer="${i}">${"ABCD"[i]}. ${a}</button>`).join("");
  $("quiz-answers").querySelectorAll("button").forEach(btn => btn.addEventListener("click", () => {
    if (qSelected) return;
    qSelected = true;
    const chosen = Number(btn.dataset.answer);
    if (chosen === q[2]) qScore++;
    $("quiz-answers").querySelectorAll("button").forEach((b,i) => {
      b.disabled = true;
      if (i === q[2]) b.classList.add("correct");
      if (i === chosen && chosen !== q[2]) b.classList.add("wrong");
    });
    $("quiz-feedback").textContent = (chosen === q[2] ? "✓ Chính xác! " : "✕ Chưa chính xác. ") + q[3];
    $("quiz-feedback").style.color = chosen === q[2] ? "#16734a" : "#a45c18";
    $("quiz-score").textContent = `Đúng ${qScore}`;
    $("quiz-next").textContent = qIndex === questions.length-1 ? "Xem kết quả" : "Câu tiếp theo →";
    $("quiz-next").classList.remove("hidden");
  }));
}
function startQuiz() {
  qIndex = 0; qScore = 0; qSelected = false;
  $("quiz-start").classList.add("hidden"); $("quiz-result").classList.add("hidden"); $("quiz-run").classList.remove("hidden");
  renderQuestion();
}
$("start-quiz").addEventListener("click", startQuiz);
$("retry-quiz").addEventListener("click", startQuiz);
$("quiz-next").addEventListener("click", () => {
  qIndex++; qSelected = false;
  if (qIndex < questions.length) renderQuestion();
  else {
    quizCount++; localStorage.setItem(localQuizKey, String(quizCount)); updateStats();
    $("quiz-run").classList.add("hidden"); $("quiz-result").classList.remove("hidden");
    $("result-score").textContent = `${qScore}/${questions.length} câu đúng`;
    $("result-note").textContent = qScore >= 8 ? "Rất tốt! Bạn có nền tảng nhận thức tốt." : qScore >= 5 ? "Khá tốt! Hãy tiếp tục củng cố kiến thức." : "Bạn nên xem lại nội dung và thử lại.";
  }
});

function updateStats() {
  $("stat-quiz").textContent = quizCount;
  $("stat-survey").textContent = surveyRows.length;
  $("survey-count").textContent = surveyRows.length;
}
updateStats();

$("survey-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const row = {
    year: form.get("year"),
    knowledge: form.get("knowledge"),
    exposure: form.get("exposure"),
    channels: form.getAll("channels"),
    method: form.get("method"),
    suggestion: String(form.get("suggestion") || "").trim()
  };
  const message = $("survey-message");
  try {
    if (supabase) {
      const { error } = await supabase.from("survey_responses").insert(row);
      if (error) throw error;
      message.textContent = "Đã gửi phiếu khảo sát thành công. Cảm ơn bạn đã tham gia!";
    } else {
      surveyRows.push({ ...row, submitted_at: new Date().toISOString() });
      localStorage.setItem(localSurveyKey, JSON.stringify(surveyRows));
      message.textContent = "Đã lưu phiếu trên trình duyệt này. Để gửi dữ liệu tập trung, quản trị viên cần cấu hình Supabase theo hướng dẫn trong README.";
    }
    message.classList.remove("hidden"); updateStats(); event.currentTarget.reset();
  } catch (error) {
    console.error(error);
    message.textContent = "Chưa gửi được phiếu lên máy chủ. Vui lòng thử lại hoặc liên hệ người quản trị.";
    message.classList.remove("hidden");
  }
});

$("export-survey").addEventListener("click", () => {
  if (!surveyRows.length) { toast("Chưa có dữ liệu cục bộ để xuất."); return; }
  const columns = ["year","knowledge","exposure","channels","method","suggestion","submitted_at"];
  const csv = "\uFEFF" + [columns.join(","), ...surveyRows.map(row => columns.map(key => {
    let value = Array.isArray(row[key]) ? row[key].join("; ") : (row[key] ?? "");
    return `"${String(value).replaceAll('"','""')}"`;
  }).join(","))].join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type:"text/csv;charset=utf-8" }));
  const a = document.createElement("a"); a.href = url; a.download = "khao-sat-phap-luat-hoc-duong.csv"; a.click(); URL.revokeObjectURL(url);
});

const answers = [
  [/sinh viên|trách nhiệm/i,"Sinh viên cần chấp hành pháp luật; không tham gia các hành vi trái pháp luật liên quan đến ma túy; chủ động tìm hiểu kiến thức, tuyên truyền cho cộng đồng và tìm kiếm sự hỗ trợ khi gặp tình huống nguy hiểm."],
  [/luật|73\/2021|2021/i,"Luật Phòng, chống ma túy số 73/2021/QH14 được Quốc hội thông qua ngày 30/3/2021 và có hiệu lực từ ngày 01/01/2022. Luật quy định về phòng ngừa, đấu tranh và trách nhiệm của cơ quan, tổ chức, cá nhân trong phòng, chống ma túy."],
  [/rủ rê|ép buộc|mời sử dụng/i,"Bạn nên kiên quyết từ chối, rời khỏi tình huống nguy hiểm, tìm người đáng tin cậy hỗ trợ và báo cơ quan chức năng nếu có hành vi đe dọa hoặc lôi kéo vi phạm pháp luật."],
  [/ma túy thế hệ mới|chất mới/i,"Các chất ma túy mới có thành phần và tác động đa dạng, khó dự đoán. Không thử, không nhận, không vận chuyển chất không rõ nguồn gốc. Hãy tham khảo thông tin từ cơ quan chức năng và nguồn y tế chính thống."],
  [/xử phạt|hình phạt|chế tài/i,"Chế tài phụ thuộc vào hành vi, tính chất, mức độ và tình tiết cụ thể. Có thể phát sinh trách nhiệm hành chính hoặc hình sự. Cần đối chiếu văn bản hiện hành và hỏi cơ quan có thẩm quyền để xác định trường hợp cụ thể."],
  [/cấp cứu|ngộ độc/i,"Nếu có dấu hiệu ngộ độc hoặc nguy hiểm tính mạng, hãy gọi cấp cứu 115 ngay. Không tự ý cho uống thuốc, không ép ăn uống và không để người gặp nạn ở một mình."]
];
function addChat(text, type) {
  const el = document.createElement("div"); el.className = `chat-message ${type}`; el.textContent = text;
  $("chat-box").appendChild(el); $("chat-box").scrollTop = $("chat-box").scrollHeight;
}
function askAssistant(question) {
  addChat(question, "user");
  const match = answers.find(([pattern]) => pattern.test(question));
  const response = match ? match[1] : "Tôi chưa có dữ liệu đủ để trả lời chính xác câu hỏi này. Bạn nên tra cứu tại Cơ sở dữ liệu quốc gia về văn bản pháp luật hoặc liên hệ giảng viên, cơ quan có thẩm quyền. Bạn có thể hỏi về trách nhiệm sinh viên, Luật Phòng, chống ma túy năm 2021, cách ứng xử khi bị lôi kéo hoặc tình huống khẩn cấp.";
  addChat(response, "bot");
}
$("chat-form").addEventListener("submit", event => {
  event.preventDefault(); const input = $("chat-input"); const question = input.value.trim();
  if (question) { askAssistant(question); input.value = ""; }
});
document.querySelectorAll(".quick").forEach(btn => btn.addEventListener("click", () => askAssistant(btn.dataset.question)));
