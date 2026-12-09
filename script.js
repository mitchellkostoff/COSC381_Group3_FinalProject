const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const palette = ['linear-gradient(120deg,#d84552,#96373f)', 'linear-gradient(120deg,#e8a66b,#c97a49)', 'linear-gradient(120deg,#58b7a0,#278a79)', 'linear-gradient(120deg,#5e9de3,#4d70c8)', 'linear-gradient(120deg,#db7e9d,#b94c77)'];
const seed = {
    classes: [{ id: 'c1', code: 'CS 101', name: 'Introduction to Computer Science', professor: 'Dr. Maya Chen', room: 'Science Hall · 204', color: 0, icon: '⌘' }, { id: 'c2', code: 'ENG 210', name: 'Academic Writing & Research', professor: 'Prof. Elliot Brooks', room: 'West Hall · 118', color: 1, icon: '✎' }, { id: 'c3', code: 'MATH 150', name: 'College Algebra', professor: 'Dr. Nina Patel', room: 'Math Center · 310', color: 2, icon: '∑' }],
    assignments: [{ id: 'a1', classId: 'c1', title: 'Chapter 4 · Problem Set', description: 'Complete problems 1–12. Show your work and explain your reasoning for each answer.', due: '2026-10-29', attachments: [], submissions: [], created: '2026-10-21' }, { id: 'a2', classId: 'c2', title: 'Research Proposal Draft', description: 'Submit a 2–3 page proposal with your research question, working thesis, and at least three credible sources.', due: '2026-10-31', attachments: [], submissions: [{ student: 'User ', date: '2026-10-23', files: [], grade: null, feedback: '' }], created: '2026-10-22' }, { id: 'a3', classId: 'c3', title: 'Functions Practice Worksheet', description: 'Complete the worksheet on functions and graphing. Upload your completed work as a PDF or image.', due: '2026-11-02', attachments: [], submissions: [], created: '2026-10-23' }, { id: 'a4', classId: 'c1', title: 'Programming Lab 2', description: 'Write a program that reads a list of values and prints summary statistics. Include your source code and a short explanation.', due: '2026-10-20', attachments: [], submissions: [{ student: 'User', date: '2026-10-19', files: [], grade: 94, feedback: 'Great work. Clear logic and helpful comments.' }], created: '2026-10-14' }],
    announcements: [{ id: 'n1', classId: 'c1', title: 'Lab session moved to Thursday', body: 'This week’s lab will meet in Science Hall 210 on Thursday. Please bring your laptop and make sure your development tools are installed.', date: '2026-10-24', author: 'Dr. Maya Chen' }, { id: 'n2', classId: 'c2', title: 'Research library workshop', body: 'The library is hosting a citation and research workshop on Wednesday at 2 PM. Attendance is optional, but it is a great way to get feedback on your sources.', date: '2026-10-23', author: 'Prof. Elliot Brooks' }, { id: 'n3', classId: 'c3', title: 'Review session before the quiz', body: 'I will hold an extra review session in the Math Center on Friday from 1–2 PM. Bring any questions about functions and graphing.', date: '2026-10-22', author: 'Dr. Nina Patel' }]
};
let data;
try {
    data = JSON.parse(localStorage.getItem('scmsData')) || structuredClone(seed);
}
catch {
    data = structuredClone(seed);
}
let role = 'student', mode = 'student', me = null, users = [], activeView = 'dashboard', selectedClass = null, detailTab = 'overview', modalType = null, pendingFiles = [];
const todayISO = () => new Date().toISOString().slice(0, 10);
const escapeHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const cls = id => data.classes.find(c => c.id === id);
const allSubs = () => visAssignments().flatMap(a => (a.submissions || []).map((s, i) => ({ ...s, assignment: a, subIndex: i })));
const isGraded = s => s.grade !== null && s.grade !== undefined && s.grade !== '';
function save() { localStorage.setItem('scmsData', JSON.stringify(data)); render(); }
function go(view) { if ((view === 'todo' && role !== 'student') || (view === 'professor' && role !== 'professor') || (view === 'users' && mode !== 'admin') || (view === 'enroll' && mode !== 'admin')) view = 'dashboard'; activeView = view; selectedClass = null; $$('.view').forEach(v => v.classList.add('hidden')); const target = $(`#${view}View`); if (target)
    target.classList.remove('hidden'); $$('.nav-item').forEach(b => b.classList.toggle('active', b.dataset.view === view)); $('#crumbCurrent').textContent = ({ dashboard: 'Dashboard', classes: 'My classes', assignments: 'Assignments', announcements: 'Announcements', grades: 'Grades', professor: 'Professor workspace', users: 'Users', enroll: 'Enrollment', peer: 'Peer review', todo: 'Smart to-do' })[view] || view; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
function classCard(c) { const count = data.assignments.filter(a => a.classId === c.id).length; return `<article class="class-card" data-class="${c.id}"><div class="class-banner" style="background:${palette[c.color % palette.length]}"><div class="course-code">${escapeHtml(c.code)}</div><div class="course-symbol">${escapeHtml(c.icon || '✦')}</div></div><div class="class-body"><h3>${escapeHtml(c.name)}</h3><p>${escapeHtml(c.professor)}</p><div class="class-meta"><span>${count} assignments</span><b>Open class →</b></div></div></article>`; }
function assignmentStatus(a) { const s = (a.submissions || []).find(x => x.student === sid()); return s ? (isGraded(s) ? 'graded' : 'submitted') : 'todo'; }
function statusPill(status) { return `<span class="status-pill ${status}">${status === 'todo' ? 'To do' : status === 'submitted' ? 'Submitted' : 'Graded'}</span>`; }
function fileLinks(files) { return (files || []).map(f => f.data ? `<a class="file-link" href="${f.data}" download="${escapeHtml(f.name)}">↧ ${escapeHtml(f.name)}</a>` : `<span class="file-chip">▧ ${escapeHtml(f.name)}</span>`).join(' '); }
function assignmentRow(a) { const c = cls(a.classId) || { name: 'Unknown class' }; const st = assignmentStatus(a); return `<article class="assignment-row"><div class="file-icon">▤</div><div class="assignment-main"><strong>${escapeHtml(a.title)}</strong><small>${escapeHtml(c.code)} · ${escapeHtml(c.name)} · ${typeOf(a).label} · ${Number(a.points) || 100} pts</small></div><span class="due-pill">${a.due ? 'Due ' + formatDate(a.due) : 'No due date'}</span>${role === 'student' ? statusPill(st) : `<span class="status-pill">${(a.submissions || []).length} submission(s)</span>`}<button class="row-action" data-open-assignment="${a.id}">${role === 'student' ? (st === 'todo' ? 'View / submit' : 'View work') : 'Manage'}</button></article>`; }
function formatDate(s) { if (!s)
    return 'No date'; return new Date(s + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); }
function announcementCard(n) { const c = cls(n.classId) || { code: 'General', name: 'Campus' }; return `<article class="announcement-card"><div class="announcement-top"><span class="stat-icon lavender">◉</span><div><h3>${escapeHtml(n.title)}</h3><small>${escapeHtml(c.code)} · ${escapeHtml(n.author || 'Course professor')} · ${formatDate(n.date)}</small></div></div><p>${escapeHtml(n.body)}</p>${fileLinks(n.attachments || [])}</article>`; }
function render() { const assignments = [...visAssignments()].sort((a, b) => (a.due || '9999').localeCompare(b.due || '9999')); const studentSubs = allSubs().filter(s => s.student === sid()); const graded = studentSubs.filter(isGraded); const avg = graded.length ? Math.round(graded.reduce((n, s) => n + Number(s.grade), 0) / graded.length * 10) / 10 : 0; $('#statClasses').textContent = visClasses().length; $('#statTodo').textContent = assignments.filter(a => assignmentStatus(a) === 'todo').length; $('#statSubmitted').textContent = studentSubs.length; $('#statAverage').textContent = graded.length ? avg + '%' : '—'; $('#upcomingList').innerHTML = assignments.filter(a => role === 'professor' || assignmentStatus(a) === 'todo').slice(0, 4).map(assignmentRow).join('') || '<div class="empty-state">You’re all caught up. No assignments to show.</div>'; $('#dashboardClasses').innerHTML = visClasses().slice(0, 3).map(classCard).join('') || '<div class="empty-state">' + noClassMsg() + '</div>'; $('#classGrid').innerHTML = visClasses().map(classCard).join('') || '<div class="empty-state">' + noClassMsg() + '</div>'; $('#allAssignments').innerHTML = assignments.filter(a => ($('#assignmentClassFilter').value || 'all') === 'all' || a.classId === $('#assignmentClassFilter').value).filter(a => { let f = $('#assignmentStatusFilter').value || 'all'; return f === 'all' || (role === 'professor' ? true : assignmentStatus(a) === f); }).map(assignmentRow).join('') || '<div class="empty-state">No assignments match these filters.</div>'; $('#announcementList').innerHTML = [...visNews()].sort((a, b) => (b.date || '').localeCompare(a.date || '')).map(announcementCard).join('') || '<div class="empty-state">No announcements yet.</div>'; $('#gradeSummary').innerHTML = visClasses().map(c => { let scores = graded.filter(s => s.assignment.classId === c.id); let mean = scores.length ? Math.round(scores.reduce((x, s) => x + Number(s.grade), 0) / scores.length) : null; return `<article class="grade-summary-card"><small>${escapeHtml(c.code)}</small><strong>${mean === null ? '—' : mean + '%'}</strong><div class="progress"><span style="width:${mean === null ? 0 : Math.max(0, Math.min(100, mean))}%"></span></div><small>${scores.length} graded assignment${scores.length === 1 ? '' : 's'}</small></article>`; }).join(''); $('#gradeRows').innerHTML = graded.map(s => `<tr><td>${escapeHtml(s.assignment.title)}</td><td>${escapeHtml((cls(s.assignment.classId) || {}).code || '')}</td><td class="score">${escapeHtml(s.grade)} / 100</td><td>${escapeHtml(s.feedback || 'No feedback provided')}</td></tr>`).join('') || '<tr><td colspan="4">No grades have been released yet.</td></tr>'; $('#profClassCount').textContent = visClasses().length; $('#profAssignmentCount').textContent = visAssignments().length; $('#profNeedsGrading').textContent = allSubs().filter(s => !isGraded(s)).length; $('#submissionList').innerHTML = allSubs().map(s => `<article class="submission-card"><div><h3>${escapeHtml(s.assignment.title)} <span style="color:#9a9caf;font-weight:400">· ${escapeHtml((cls(s.assignment.classId) || {}).code || '')}</span></h3><p>${escapeHtml(uname(s.student))} · Submitted ${formatDate(s.date)}</p>${fileLinks(s.files || []) || '<small>No file attached</small>'}</div><form class="grade-form" data-grade-form="${s.assignment.id}" data-student="${escapeHtml(s.student)}"><input type="number" min="0" max="100" name="grade" placeholder="Score" value="${isGraded(s) ? escapeHtml(s.grade) : ''}" required aria-label="Score out of 100"><textarea name="feedback" placeholder="Feedback (optional)" aria-label="Feedback">${escapeHtml(s.feedback || '')}</textarea><button class="primary-button" type="submit">${isGraded(s) ? 'Update grade' : 'Post grade'}</button></form></article>`).join('') || '<div class="empty-state">No student submissions yet. They’ll appear here when students turn in work.</div>'; populateClassFilters(); if (selectedClass)
    renderClassDetail(); }
function populateClassFilters() { const fill = (sel, allLabel) => { const el = $(sel); if (!el)
    return; const old = el.value || 'all'; el.innerHTML = `<option value="all">${allLabel}</option>` + visClasses().map(c => `<option value="${c.id}">${escapeHtml(c.code)} · ${escapeHtml(c.name)}</option>`).join(''); if ([...el.options].some(o => o.value === old))
    el.value = old; }; fill('#assignmentClassFilter', 'All classes'); }
function openClass(id) { selectedClass = id; activeView = 'classes'; $$('.view').forEach(v => v.classList.add('hidden')); $('#classesView').classList.remove('hidden'); $$('.nav-item').forEach(b => b.classList.toggle('active', b.dataset.view === 'classes')); $('#crumbCurrent').textContent = 'My classes'; renderClassDetail(); $('#classDetail').scrollIntoView({ behavior: 'smooth', block: 'start' }); }
function renderClassDetail() { const c = cls(selectedClass); if (!c)
    return; const assignments = data.assignments.filter(a => a.classId === c.id); const news = data.announcements.filter(n => n.classId === c.id); const node = $('#classDetail'); node.classList.remove('hidden'); node.innerHTML = `<div class="detail-head"><div><div class="eyebrow">${escapeHtml(c.code)}</div><h2>${escapeHtml(c.name)}</h2><p style="color:#85889a;font-size:11px">${escapeHtml(c.professor)} · ${escapeHtml(c.room || 'Room not set')}</p></div><button class="secondary-button" id="closeClassDetail">← All classes</button></div><div class="detail-tabs"><button class="detail-tab ${detailTab === 'overview' ? 'active' : ''}" data-detail-tab="overview">Overview</button><button class="detail-tab ${detailTab === 'assignments' ? 'active' : ''}" data-detail-tab="assignments">Assignments (${assignments.length})</button><button class="detail-tab ${detailTab === 'announcements' ? 'active' : ''}" data-detail-tab="announcements">Announcements (${news.length})</button><button class="detail-tab ${detailTab === 'grades' ? 'active' : ''}" data-detail-tab="grades">Grades</button>${role === 'professor' ? `<button class="detail-tab ${detailTab === 'roster' ? 'active' : ''}" data-detail-tab="roster">Roster (${(c.students || []).length})</button>` : ''}</div><div class="detail-content" id="detailContent"></div>`; const target = $('#detailContent'); if (detailTab === 'roster') { target.innerHTML = rosterHtml(c); } else if (detailTab === 'overview') {
    target.innerHTML = `<div class="notice">Welcome to ${escapeHtml(c.name)}. Course materials and updates from your professor appear here.</div><h3>Latest announcements</h3>${news.slice(0, 2).map(announcementCard).join('') || '<div class="empty-state">No announcements posted.</div>'}<h3 style="margin-top:12px">Next assignments</h3>${assignments.slice(0, 3).map(assignmentRow).join('') || '<div class="empty-state">No assignments posted.</div>'}`;
}
else if (detailTab === 'assignments') {
    target.innerHTML = assignments.map(assignmentRow).join('') || '<div class="empty-state">No assignments posted.</div>';
}
else if (detailTab === 'announcements') {
    target.innerHTML = news.map(announcementCard).join('') || '<div class="empty-state">No announcements posted.</div>';
}
else {
    const scores = allSubs().filter(s => s.student === sid() && s.assignment.classId === c.id && isGraded(s));
    target.innerHTML = scores.map(s => `<div class="assignment-row"><div class="file-icon">✓</div><div class="assignment-main"><strong>${escapeHtml(s.assignment.title)}</strong><small>${escapeHtml(s.feedback || 'No feedback provided')}</small></div><span class="status-pill graded">${escapeHtml(s.grade)} / 100</span></div>`).join('') || '<div class="empty-state">Your released grades for this class will appear here.</div>';
} }
function field(name, label, type = 'text', placeholder = '', required = true, extra = '') { return `<div class="field"><label for="f_${name}">${label}</label>${type === 'textarea' ? `<textarea id="f_${name}" name="${name}" placeholder="${placeholder}" ${required ? 'required' : ''} ${extra}></textarea>` : `<input id="f_${name}" name="${name}" type="${type}" placeholder="${placeholder}" ${required ? 'required' : ''} ${extra}>`}</div>`; }
function classSelect(name = 'classId') { return `<div class="field"><label for="f_${name}">Class</label><select id="f_${name}" name="${name}" required>${visClasses().map(c => `<option value="${c.id}" ${selectedClass === c.id ? 'selected' : ''}>${escapeHtml(c.code)} · ${escapeHtml(c.name)}</option>`).join('')}</select></div>`; }
function fileField(label = 'Attach files', name = 'files', multiple = true) { return `<div class="field"><label>${label}</label><input type="file" id="f_${name}" name="${name}" ${multiple ? 'multiple' : ''}><small>Files are stored in this browser demo. Avoid uploading sensitive information.</small><div id="pendingFileList"></div></div>`; }
function showModal(type) { modalType = type; pendingFiles = []; const titles = { class: 'Create a class', assignment: 'Post an assignment', announcement: 'Post an announcement', submission: 'Submit assignment', user: 'Add a user' }; $('#modalSubmit').classList.remove('hidden'); $('#modalTitle').textContent = titles[type] || 'Create item'; $('#modalSubmit').textContent = type === 'submission' ? 'Submit work' : type === 'grade' ? 'Post grade' : 'Save and publish'; let html = ''; if (type === 'class') {
    html = field('code', 'Course code', 'text', 'e.g. BIO 205') + field('name', 'Course name', 'text', 'e.g. Introduction to Biology') + multi('professorIds', 'Professors', users.filter(u => u.role === 'professor')) + field('room', 'Room / location', 'text', 'e.g. Science Hall 104', false) + multi('students', 'Enroll students (optional)', users.filter(u => u.role === 'student'));
} if (type === 'assignment') {
    html = classSelect() + field('title', 'Assignment title', 'text', 'e.g. Week 4 reading response') + field('description', 'Instructions', 'textarea', 'Explain the task and submission requirements') + field('due', 'Due date', 'date', '', true) + '<div class="field"><label for="f_type">Assignment type</label><select id="f_type" name="type">' + Object.entries(TYPES).map(([k, t]) => `<option value="${k}">${t.label} (${t.weight}% of grade)</option>`).join('') + '</select></div>' + field('points', 'Points', 'number', 'e.g. 100', true, 'min="1" max="1000"') + fileField('Attach assignment files', 'attachments');
} if (type === 'announcement') {
    html = classSelect() + field('title', 'Announcement title', 'text', 'Important course update') + field('body', 'Announcement', 'textarea', 'Write an update for your class') + fileField('Attach files (optional)', 'attachments');
} if (type === 'submission') {
    const a = data.assignments.find(x => x.id === selectedAssignment);
    html = `<div class="notice">Submitting for: ${escapeHtml(a?.title || 'Assignment')}</div>` + `<div class="field"><label>Submission note (optional)</label><textarea name="note" placeholder="Add a note for your professor"></textarea></div>` + fileField('Upload your work', 'submissionFiles') + '<small>Demo tip: small files work best because they are stored in this browser.</small>';
} if (type === 'user') html = field('name', 'Full name', 'text', 'e.g. Dr. Taylor') + field('username', 'Username', 'text', 'e.g. dtaylor') + field('password', 'Temporary password', 'password', 'At least 8 characters', true, 'minlength="8" autocomplete="new-password"') + '<div class="field"><label for="f_role">Role</label><select id="f_role" name="role"><option value="student">Student</option><option value="professor">Professor</option><option value="admin">Admin</option></select></div>'; $('#modalFields').innerHTML = html; $('#modalBackdrop').classList.remove('hidden'); $('#modalForm').dataset.type = type; const pl = $('#pendingFileList'); if (pl) pl.innerHTML = ''; }
let selectedAssignment = null;
function readFiles(fileList) { return Promise.all([...fileList].map(file => new Promise(resolve => { const reader = new FileReader(); reader.onload = () => resolve({ name: file.name, type: file.type, size: file.size, data: reader.result }); reader.onerror = () => resolve({ name: file.name, type: file.type, size: file.size }); reader.readAsDataURL(file); }))); }
$('#modalFields').addEventListener('change', async (e) => { if (e.target.type === 'file') {
    pendingFiles = await readFiles(e.target.files);
    const list = $('#pendingFileList');
    if (list)
        list.innerHTML = pendingFiles.map(f => `<span class="file-chip">▧ ${escapeHtml(f.name)}</span>`).join('');
} });
function closeModal() { $('#modalSubmit').classList.remove('hidden'); $('#modalBackdrop').classList.add('hidden'); $('#modalForm').reset(); pendingFiles = []; modalType = null; }
$('#modalForm').addEventListener('submit', async e => { e.preventDefault(); const form = e.currentTarget, type = form.dataset.type, fd = new FormData(form); if (type === 'user') { await addUser(fd); return; } if (type === 'detail') return; if (type === 'assign') { saveAssign(fd); return; } if (type === 'class') {
    data.classes.push({ id: 'c' + Date.now(), code: fd.get('code').trim(), name: fd.get('name').trim(), professorIds: fd.getAll('professorIds'), students: fd.getAll('students'), room: fd.get('room').trim(), color: data.classes.length % palette.length, icon: '✦' });
    syncTeachers(data.classes[data.classes.length - 1]);
}
else if (type === 'assignment') {
    data.assignments.push({ id: 'a' + Date.now(), classId: fd.get('classId'), title: fd.get('title').trim(), description: fd.get('description').trim(), due: fd.get('due'), type: fd.get('type') || 'homework', points: Number(fd.get('points')) || 100, attachments: pendingFiles, submissions: [], created: todayISO() });
}
else if (type === 'announcement') {
    const c = cls(fd.get('classId'));
    data.announcements.unshift({ id: 'n' + Date.now(), classId: fd.get('classId'), title: fd.get('title').trim(), body: fd.get('body').trim(), date: todayISO(), author: me.name || c?.professor || 'Course professor', attachments: pendingFiles });
}
else if (type === 'submission' && !isPreview()) {
    const a = data.assignments.find(x => x.id === selectedAssignment);
    if (a) {
        a.submissions = a.submissions || [];
        a.submissions = a.submissions.filter(s => s.student !== sid());
        a.submissions.push({ student: sid(), date: todayISO(), files: pendingFiles, note: fd.get('note') || '', grade: null, feedback: '' });
    }
} closeModal(); save(); if (type === 'class')
    go('classes');
else if (type === 'assignment')
    go('assignments');
else if (type === 'announcement')
    go('announcements');
else
    go('assignments'); });
$('#closeModal').onclick = closeModal;
$('#cancelModal').onclick = closeModal;
$('#modalBackdrop').addEventListener('click', e => { if (e.target === $('#modalBackdrop'))
    closeModal(); });

$('#quickAdd').addEventListener('click', () => role === 'professor' ? showModal('assignment') : go('assignments'));
$('#addClassBtn').addEventListener('click', () => showModal('class'));
$('#newAssignmentBtn').addEventListener('click', () => { if (!visClasses().length)
    return alert(me.role === 'admin' ? 'Create a class first.' : 'An admin needs to assign you to a class first.'); showModal('assignment'); });
$('#newAnnouncementBtn').addEventListener('click', () => { if (!visClasses().length)
    return alert(me.role === 'admin' ? 'Create a class first.' : 'An admin needs to assign you to a class first.'); showModal('announcement'); });
document.addEventListener('click', e => { const nav = e.target.closest('[data-view]'); if (nav) {
    go(nav.dataset.view);
    return;
} const goBtn = e.target.closest('[data-go]'); if (goBtn) {
    go(goBtn.dataset.go);
    return;
} const card = e.target.closest('[data-class]'); if (card) {
    detailTab = 'overview';
    openClass(card.dataset.class);
    return;
} const tab = e.target.closest('[data-detail-tab]'); if (tab) {
    detailTab = tab.dataset.detailTab;
    renderClassDetail();
    return;
} if (e.target.closest('#closeClassDetail')) {
    $('#classDetail').classList.add('hidden');
    selectedClass = null;
    return;
} const open = e.target.closest('[data-open-assignment]'); if (open) {
    const a = data.assignments.find(x => x.id === open.dataset.openAssignment);
    if (!a)
        return;
    if (role === 'student') {
        selectedAssignment = a.id;
        const prior = (a.submissions || []).find(s => s.student === sid());
        $('#modalTitle').textContent = a.title;
        $('#modalFields').innerHTML = `<div class="eyebrow">${escapeHtml((cls(a.classId) || {}).code || '')}</div><p style="line-height:1.7;color:#666a80">${escapeHtml(a.description)}</p><p><b>Due:</b> ${formatDate(a.due)}</p><div>${fileLinks(a.attachments || []) || '<small>No instructor files attached.</small>'}</div>${prior ? `<div class="notice" style="margin-top:15px">${isGraded(prior) ? 'Grade released: ' + escapeHtml(prior.grade) + ' / 100' : 'Submission received'} · ${formatDate(prior.date)}</div>${fileLinks(prior.files || [])}` : ''}<div style="margin-top:18px"><button class="primary-button" type="button" id="submitFromDetail">${prior ? 'Replace submission' : 'Submit work'}</button></div>`;
        $('#modalSubmit').classList.add('hidden');
        $('#modalBackdrop').classList.remove('hidden');
        $('#modalForm').dataset.type = 'detail';
        if (isPreview()) { $('#submitFromDetail').parentElement.innerHTML = '<div class="notice">Preview only. Students submit their work here.</div>'; } else { $('#submitFromDetail').onclick = () => { closeModal(); showModal('submission'); }; }
    }
    else {
        selectedClass = a.classId;
        detailTab = 'assignments';
        openClass(a.classId);
    }
    return;
} });
document.addEventListener('submit', e => { const form = e.target.closest('[data-grade-form]'); if (!form)
    return; e.preventDefault(); const a = data.assignments.find(x => x.id === form.dataset.gradeForm); const s = (a?.submissions || []).find(x => x.student === form.dataset.student); if (!s)
    return; const fd = new FormData(form); s.grade = Math.max(0, Math.min(100, Number(fd.get('grade')))); s.feedback = String(fd.get('feedback') || '').trim(); save(); });
$('#assignmentClassFilter').addEventListener('change', render);
$('#assignmentStatusFilter').addEventListener('change', render);
$('#todayDate').textContent = new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
/* ---------- Sign in, roles and view switching ---------- */
const USERS_KEY = 'scmsUsers', SESSION_KEY = 'scmsSession', PREVIEW_ID = 'u_student';
const roleName = { student: 'Student', professor: 'Professor', admin: 'Admin' };
const DEMO = { student: ['student', 'student123'], professor: ['professor', 'professor123'], admin: ['admin', 'admin123'] };
const sid = () => (me && me.role === 'student') ? me.id : PREVIEW_ID;
const isPreview = () => !!me && me.role !== 'student' && mode === 'student';
const uname = id => (users.find(u => u.id === id) || {}).name || 'Student';
const initials = n => n.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase() || 'U';
const newId = () => 'u_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
const newSalt = () => [...crypto.getRandomValues(new Uint8Array(8))].map(b => b.toString(16).padStart(2, '0')).join('');
async function hashPw(pw, salt) {
    const text = salt + ':' + pw;
    if (window.crypto && crypto.subtle) {
        const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
        return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
    }
    let h = 5381;
    for (const ch of text) h = ((h << 5) + h + ch.charCodeAt(0)) | 0;
    return 'x' + h;
}
async function makeUser(id, username, name, userRole, pw) { const salt = newSalt(); return { id, username, name, role: userRole, salt, hash: await hashPw(pw, salt) }; }
function saveUsers() { localStorage.setItem(USERS_KEY, JSON.stringify(users)); }
async function loadUsers() {
    try { users = JSON.parse(localStorage.getItem(USERS_KEY)) || []; } catch { users = []; }
    if (!users.length) {
        users = [await makeUser(PREVIEW_ID, 'student', 'Jordan Lee', 'student', 'student123'), await makeUser('u_professor', 'professor', 'Dr. Maya Chen', 'professor', 'professor123'), await makeUser('u_admin', 'admin', 'Site Admin', 'admin', 'admin123')];
        saveUsers();
    }
}
function migrateSubmissions() {
    let changed = false;
    data.assignments.forEach(a => (a.submissions || []).forEach(s => { if (String(s.student).trim() === 'User') { s.student = PREVIEW_ID; changed = true; } }));
    if (changed) localStorage.setItem('scmsData', JSON.stringify(data));
}
function setAuthTab(tab) {
    $('#signInForm').classList.toggle('hidden', tab !== 'signin');
    $('#signUpForm').classList.toggle('hidden', tab !== 'signup');
    $$('[data-auth-tab]').forEach(b => { const on = b.dataset.authTab === tab; b.classList.toggle('active', on); b.setAttribute('aria-selected', on); });
    $$('.form-error').forEach(p => p.textContent = '');
}
function showAuth() { document.body.classList.add('signed-out'); $('#authScreen').classList.remove('hidden'); setAuthTab('signin'); }
function startSession(user, remember) {
    me = user; mode = user.role;
    localStorage.removeItem(SESSION_KEY); sessionStorage.removeItem(SESSION_KEY);
    (remember ? localStorage : sessionStorage).setItem(SESSION_KEY, user.id);
    $('#authScreen').classList.add('hidden'); document.body.classList.remove('signed-out');
    applyMode(); go(landing());
}
const landing = () => mode === 'admin' ? 'enroll' : mode === 'professor' ? 'professor' : 'dashboard';
function signOut() {
    me = null; localStorage.removeItem(SESSION_KEY); sessionStorage.removeItem(SESSION_KEY);
    document.body.classList.remove('is-professor', 'is-admin');
    $('#modalBackdrop').classList.add('hidden'); $('#classDetail').classList.add('hidden'); selectedClass = null;
    showAuth();
}
function applyMode() {
    role = mode === 'student' ? 'student' : 'professor';
    document.body.classList.toggle('is-professor', role === 'professor');
    document.body.classList.toggle('is-admin', mode === 'admin');
    const prev = isPreview(), hr = new Date().getHours(), greet = hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening';
    $('#profileName').textContent = me.name; $('#roleLabel').textContent = roleName[me.role];
    $('#profileAvatar').textContent = $('#topAvatar').textContent = initials(me.name);
    $('#welcomeEyebrow').textContent = prev ? 'STUDENT PREVIEW' : role === 'professor' ? 'YOUR TEACHING SPACE' : 'YOUR LEARNING SPACE';
    $('#pageTitle').innerHTML = prev ? 'Student view <span>✦</span>' : role === 'professor' ? `Welcome back, ${escapeHtml(me.name)} <span>✦</span>` : `${greet}, ${escapeHtml(me.name.split(' ')[0])} <span>✦</span>`;
    $('#pageSubtitle').textContent = prev ? 'This is what students see when they sign in.' : role === 'professor' ? 'Manage your courses and support student progress.' : 'Here’s what’s happening with your classes today.';
    $('#previewBanner').classList.toggle('hidden', !prev);
    const opts = me.role === 'admin' ? [['admin', 'Admin'], ['professor', 'Professor'], ['student', 'Student']] : me.role === 'professor' ? [['professor', 'Professor'], ['student', 'Student preview']] : [];
    $('#modeSwitch').classList.toggle('hidden', !opts.length);
    $('#modeSwitch').innerHTML = opts.map(([m, l]) => `<button type="button" class="${m === mode ? 'active' : ''}" data-mode="${m}" aria-pressed="${m === mode}">${l}</button>`).join('');
    renderUsers(); render();
}
function renderUsers() {
    if (!me || me.role !== 'admin') return;
    $('#userRows').innerHTML = users.map(u => `<tr><td>${escapeHtml(u.name)}</td><td>${escapeHtml(u.username)}</td><td>${u.id === me.id ? roleName[u.role] : `<select data-user-role="${u.id}" aria-label="Role for ${escapeHtml(u.name)}">${Object.keys(roleName).map(r => `<option value="${r}" ${u.role === r ? 'selected' : ''}>${roleName[r]}</option>`).join('')}</select>`}</td><td>${u.id === me.id ? '<small>You</small>' : `<button class="secondary-button" data-delete-user="${u.id}">Remove</button>`}</td></tr>`).join('');
}
async function addUser(fd) {
    const username = String(fd.get('username')).trim();
    if (users.some(u => u.username.toLowerCase() === username.toLowerCase())) return alert('That username is taken. Choose another.');
    users.push(await makeUser(newId(), username, String(fd.get('name')).trim(), fd.get('role'), String(fd.get('password'))));
    saveUsers(); closeModal(); renderUsers();
}
$$('[data-auth-tab]').forEach(b => b.onclick = () => setAuthTab(b.dataset.authTab));
$$('[data-demo]').forEach(b => b.onclick = () => { const [u, p] = DEMO[b.dataset.demo]; setAuthTab('signin'); $('#si_user').value = u; $('#si_pass').value = p; $('#si_pass').focus(); });
$('#signInForm').addEventListener('submit', async e => {
    e.preventDefault(); const form = e.currentTarget, f = new FormData(form), key = String(f.get('username')).trim().toLowerCase();
    const u = users.find(x => x.username.toLowerCase() === key);
    if (!u || await hashPw(String(f.get('password')), u.salt) !== u.hash) { $('#signInError').textContent = 'That username and password don’t match. Check both and try again.'; return; }
    form.reset(); startSession(u, f.get('remember') === 'on');
});
$('#signUpForm').addEventListener('submit', async e => {
    e.preventDefault(); const form = e.currentTarget, f = new FormData(form), err = $('#signUpError'), username = String(f.get('username')).trim(), pw = String(f.get('password'));
    if (!/^[\w.-]{3,}$/.test(username)) return err.textContent = 'Usernames need 3 or more letters, numbers, dots, dashes or underscores.';
    if (users.some(u => u.username.toLowerCase() === username.toLowerCase())) return err.textContent = 'That username is taken. Try another.';
    if (pw.length < 8) return err.textContent = 'Use at least 8 characters for your password.';
    if (pw !== f.get('confirm')) return err.textContent = 'The passwords don’t match.';
    const u = await makeUser(newId(), username, String(f.get('name')).trim(), 'student', pw);
    users.push(u); saveUsers(); form.reset(); startSession(u, true);
});
$('#signOut').onclick = signOut;
$('#newUserBtn').onclick = () => showModal('user');
$('#modeSwitch').addEventListener('click', e => { const b = e.target.closest('[data-mode]'); if (!b || !me || b.dataset.mode === mode) return; mode = b.dataset.mode; applyMode(); go(landing()); });
document.addEventListener('change', e => { const sel = e.target.closest('[data-user-role]'); const u = sel && users.find(x => x.id === sel.dataset.userRole); if (u && u.id !== me.id) { u.role = sel.value; purgeUser(u.id); saveUsers(); save(); renderUsers(); } });
document.addEventListener('click', e => { const del = e.target.closest('[data-delete-user]'); const u = del && users.find(x => x.id === del.dataset.deleteUser); if (u && u.id !== me.id && confirm(`Remove ${u.name}? They will no longer be able to sign in.`)) { users = users.filter(x => x !== u); purgeUser(u.id); localStorage.setItem('scmsData', JSON.stringify(data)); saveUsers(); renderUsers(); } });
/* ---------- Class rosters ---------- */
const visClasses = () => role === 'professor' ? (me.role === 'admin' ? data.classes : data.classes.filter(c => (c.professorIds || []).includes(me.id))) : data.classes.filter(c => (c.students || []).includes(sid()));
const noClassMsg = () => role === 'professor' ? (me.role === 'admin' ? 'No classes yet. Create one from Enrollment.' : 'No classes are assigned to you yet. An admin will assign them.') : 'You’re not enrolled in any classes yet. An admin will enroll you.';
const visAssignments = () => { const ids = visClasses().map(c => c.id); return data.assignments.filter(a => ids.includes(a.classId)); };
const visNews = () => { const ids = visClasses().map(c => c.id); return data.announcements.filter(n => ids.includes(n.classId)); };
function ensureRosters() {
    const seed = { c1: ['u_student', 'u_student2', 'u_student3'], c2: ['u_student', 'u_student2', 'u_student3'], c3: ['u_student', 'u_student2'] };
    let changed = false;
    data.classes.forEach(c => { if (!Array.isArray(c.students)) { c.students = seed[c.id] || []; changed = true; } });
    if (changed) localStorage.setItem('scmsData', JSON.stringify(data));
}
const syncTeachers = c => { c.professor = (c.professorIds || []).map(id => (users.find(u => u.id === id) || {}).name).filter(Boolean).join(', ') || 'Unassigned'; };
function purgeUser(id) { data.classes.forEach(c => { c.students = (c.students || []).filter(i => i !== id); c.professorIds = (c.professorIds || []).filter(i => i !== id); syncTeachers(c); }); localStorage.setItem('scmsData', JSON.stringify(data)); }
function unenroll(c, id) { c.students = (c.students || []).filter(x => x !== id); const ids = data.assignments.filter(a => a.classId === c.id).map(a => a.id); data.reviews = (data.reviews || []).filter(r => r.status === 'done' || !ids.includes(r.assignmentId) || (r.reviewer !== id && r.author !== id)); }
const multi = (name, label, list) => `<div class="field"><label for="f_${name}">${label}</label><select id="f_${name}" name="${name}" multiple size="4">${list.map(u => `<option value="${u.id}">${escapeHtml(u.name)} (${escapeHtml(u.username)})</option>`).join('')}</select><small>Hold Ctrl or ⌘ to pick several.</small></div>`;
function rosterHtml(c) {
    const admin = mode === 'admin', sids = c.students || [], tids = c.professorIds || [];
    const person = (id, k) => { const u = users.find(x => x.id === id) || {}; return `<div class="assignment-row"><div class="file-icon">${k === 't' ? '✎' : '◉'}</div><div class="assignment-main"><strong>${escapeHtml(u.name || 'Unknown')}</strong><small>${escapeHtml(u.username || '')} · ${k === 't' ? 'Professor' : 'Student'}</small></div>${admin ? `<button class="row-action" data-roster-remove="${c.id}:${id}:${k}">Remove</button>` : ''}</div>`; };
    const adder = (k, pool, label) => admin ? `<form class="filter-row" data-roster-add="${c.id}:${k}"><select name="user" aria-label="${label}" ${pool.length ? '' : 'disabled'}>${pool.map(u => `<option value="${u.id}">${escapeHtml(u.name)} (${escapeHtml(u.username)})</option>`).join('') || '<option>Everyone is already assigned</option>'}</select><button class="primary-button" type="submit" ${pool.length ? '' : 'disabled'}>${label}</button></form>` : '';
    return `<h3>Professors</h3>${adder('t', users.filter(u => u.role === 'professor' && !tids.includes(u.id)), 'Assign professor')}${tids.map(id => person(id, 't')).join('') || '<div class="empty-state">No professor assigned yet.</div>'}<h3 style="margin-top:14px">Students (${sids.length})</h3>${adder('s', users.filter(u => u.role === 'student' && !sids.includes(u.id)), 'Enroll student')}${sids.map(id => person(id, 's')).join('') || '<div class="empty-state">No students enrolled yet.</div>'}`;
}
document.addEventListener('submit', e => {
    const f = e.target.closest('[data-roster-add]'); if (!f || mode !== 'admin') return; e.preventDefault();
    const [cid, k] = f.dataset.rosterAdd.split(':'), c = cls(cid), id = new FormData(f).get('user'), key = k === 't' ? 'professorIds' : 'students';
    if (c && id && !(c[key] || []).includes(id)) { c[key] = [...(c[key] || []), id]; syncTeachers(c); save(); }
});
document.addEventListener('click', e => {
    if (mode !== 'admin') return;
    const b = e.target.closest('[data-roster-remove]');
    if (b) { const [cid, id, k] = b.dataset.rosterRemove.split(':'), c = cls(cid); if (!c) return; if (k === 't') { c.professorIds = (c.professorIds || []).filter(x => x !== id); syncTeachers(c); } else unenroll(c, id); save(); return; }
    const m = e.target.closest('[data-manage-class]'); if (m) { go('classes'); detailTab = 'roster'; openClass(m.dataset.manageClass); return; }
    const d = e.target.closest('[data-delete-class]'); const c = d && cls(d.dataset.deleteClass);
    if (c && confirm(`Delete ${c.code}? Its assignments, announcements and reviews will be removed for everyone.`)) { const ids = data.assignments.filter(a => a.classId === c.id).map(a => a.id); data.classes = data.classes.filter(x => x !== c); data.assignments = data.assignments.filter(a => a.classId !== c.id); data.announcements = data.announcements.filter(n => n.classId !== c.id); data.reviews = (data.reviews || []).filter(r => !ids.includes(r.assignmentId)); save(); return; }
    const ed = e.target.closest('[data-edit-enroll]'); if (ed) openAssign(ed.dataset.editEnroll);
});
$('#enrollNewClass').onclick = () => showModal('class');
function openAssign(uid) {
    const u = users.find(x => x.id === uid); if (!u) return; const key = u.role === 'professor' ? 'professorIds' : 'students';
    showModal('assign'); $('#modalTitle').textContent = `${u.name} · ${u.role === 'professor' ? 'Classes taught' : 'Classes enrolled'}`; $('#modalSubmit').textContent = 'Save classes';
    $('#modalFields').innerHTML = `<input type="hidden" name="uid" value="${u.id}">` + (data.classes.map(c => `<label class="check"><input type="checkbox" name="cls" value="${c.id}" ${(c[key] || []).includes(u.id) ? 'checked' : ''}> ${escapeHtml(c.code)} · ${escapeHtml(c.name)}</label>`).join('') || '<div class="empty-state">Create a class first.</div>');
}
function saveAssign(fd) {
    const u = users.find(x => x.id === fd.get('uid')); if (!u) return; const key = u.role === 'professor' ? 'professorIds' : 'students', on = fd.getAll('cls');
    data.classes.forEach(c => { const has = (c[key] || []).includes(u.id); if (on.includes(c.id) && !has) c[key] = [...(c[key] || []), u.id]; if (!on.includes(c.id) && has) { if (key === 'students') unenroll(c, u.id); else c.professorIds = c.professorIds.filter(i => i !== u.id); } syncTeachers(c); });
    closeModal(); save();
}
function renderEnroll() {
    if (!me || mode !== 'admin') return; const e = escapeHtml;
    const chips = list => list.map(c => `<span class="chip">${e(c.code)}</span>`).join(' ') || '<small>None yet</small>';
    $('#enrollClasses').innerHTML = data.classes.map(c => `<tr><td><b>${e(c.code)}</b> <small>${e(c.name)}</small></td><td>${e(c.professor)}</td><td>${(c.students || []).length}</td><td><button class="secondary-button" data-manage-class="${c.id}">Manage people</button><button class="secondary-button" data-delete-class="${c.id}">Delete</button></td></tr>`).join('') || '<tr><td colspan="4">No classes yet. Create the first one.</td></tr>';
    const row = (u, key) => `<tr><td>${e(u.name)}</td><td>${e(u.username)}</td><td><div class="chip-row">${chips(data.classes.filter(c => (c[key] || []).includes(u.id)))}</div></td><td><button class="secondary-button" data-edit-enroll="${u.id}">Edit classes</button></td></tr>`;
    $('#enrollProfs').innerHTML = users.filter(u => u.role === 'professor').map(u => row(u, 'professorIds')).join('') || '<tr><td colspan="4">No professors yet. Add one from Users.</td></tr>';
    $('#enrollStudents').innerHTML = users.filter(u => u.role === 'student').map(u => row(u, 'students')).join('') || '<tr><td colspan="4">No students yet.</td></tr>';
}
function renderProfStudents() {
    const el = $('#profStudents'); if (!el || !me || role !== 'professor') return;
    const cl = visClasses(), ids = [...new Set(cl.flatMap(c => c.students || []))];
    el.innerHTML = ids.map(id => `<tr><td>${escapeHtml(uname(id))}</td><td><div class="chip-row">${cl.filter(c => (c.students || []).includes(id)).map(c => `<span class="chip">${escapeHtml(c.code)}</span>`).join(' ')}</div></td></tr>`).join('') || '<tr><td colspan="2">No students are enrolled in your classes yet.</td></tr>';
}
{ const prev = render; render = function () { prev(); if (me) { renderEnroll(); renderProfStudents(); } }; }
async function ensureClassDb() {
    for (const [id, un, nm] of [['u_prof2', 'brooks', 'Prof. Elliot Brooks'], ['u_prof3', 'patel', 'Dr. Nina Patel']])
        if (!users.some(u => u.id === id || u.username === un)) users.push(await makeUser(id, un, nm, 'professor', 'professor123'));
    saveUsers();
    const teach = { c1: ['u_professor'], c2: ['u_prof2'], c3: ['u_prof3'] }, oldRoster = { c1: 'u_student,u_student2,u_student3', c2: 'u_student,u_student2,u_student3', c3: 'u_student,u_student2' }, newRoster = { c1: ['u_student', 'u_student2'], c2: ['u_student', 'u_student2', 'u_student3'], c3: ['u_student', 'u_student3'] };
    data.classes.forEach(c => {
        if (!Array.isArray(c.professorIds)) c.professorIds = teach[c.id] || users.filter(u => u.role === 'professor' && u.name === c.professor).map(u => u.id);
        if (newRoster[c.id] && (c.students || []).join(',') === oldRoster[c.id]) c.students = newRoster[c.id];
        syncTeachers(c);
    });
    localStorage.setItem('scmsData', JSON.stringify(data));
}
/* ---------- Smart to-do ---------- */
const TYPES = { exam: { label: 'Exam', weight: 35 }, project: { label: 'Project', weight: 25 }, quiz: { label: 'Quiz', weight: 15 }, lab: { label: 'Lab', weight: 15 }, homework: { label: 'Homework', weight: 10 } };
const MAX_WEIGHT = 35;
const typeOf = a => TYPES[a.type] || TYPES.homework;
const plusDays = n => { const d = new Date(); d.setDate(d.getDate() + n); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
const daysLeft = a => a.due ? Math.round((new Date(a.due + 'T00:00:00') - new Date(todayISO() + 'T00:00:00')) / 864e5) : 30;
function priority(a) {
    const d = daysLeft(a), t = typeOf(a), pts = Number(a.points) || 100;
    const urgency = d <= 0 ? 1 : Math.exp(-d / 7), weight = t.weight / MAX_WEIGHT, points = Math.min(pts / 100, 1);
    const score = Math.round(100 * (0.45 * urgency + 0.30 * weight + 0.25 * points));
    return { a, d, t, pts, score, level: score >= 65 ? 'High' : score >= 40 ? 'Medium' : 'Low' };
}
function todoItem(p, i) {
    const c = cls(p.a.classId) || {}, n = Math.abs(p.d), s = n === 1 ? '' : 's';
    const when = p.d < 0 ? `${n} day${s} overdue` : p.d === 0 ? 'Due today' : p.d === 1 ? 'Due tomorrow' : `Due in ${p.d} days`;
    return `<article class="todo-item"><div class="todo-rank">${i + 1}</div><div class="todo-main"><strong>${escapeHtml(p.a.title)}</strong><small>${escapeHtml(c.code || '')} · ${escapeHtml(c.name || '')}</small><div class="todo-chips"><span class="chip ${p.d < 0 ? 'hot' : ''}">${when}</span><span class="chip">${p.t.label} · ${p.t.weight}% of grade</span><span class="chip">${p.pts} pts</span></div></div><div class="todo-score"><span class="priority ${p.level.toLowerCase()}">${p.level} priority</span><div class="score-bar" aria-hidden="true"><i style="width:${p.score}%"></i></div><small>Score ${p.score}/100</small></div><button class="row-action" data-open-assignment="${p.a.id}">Open</button></article>`;
}
function renderTodo() {
    const block = $('#focusBlock'); if (!block) return;
    const stu = role === 'student';
    block.classList.toggle('hidden', !stu);
    const list = stu ? visAssignments().filter(a => assignmentStatus(a) === 'todo').map(priority).sort((x, y) => y.score - x.score || (x.a.due || '').localeCompare(y.a.due || '')) : [];
    const empty = '<div class="empty-state">You’re all caught up. Nothing is waiting on you.</div>';
    $('#focusList').innerHTML = list.slice(0, 3).map(todoItem).join('') || empty;
    $('#todoList').innerHTML = list.map(todoItem).join('') || empty;
}
function ensureTodoData() {
    const meta = { a1: ['homework', 50], a2: ['project', 100], a3: ['homework', 30], a4: ['lab', 100] };
    data.assignments.forEach(a => { const m = meta[a.id] || ['homework', 50]; if (!a.type) a.type = m[0]; if (!a.points) a.points = m[1]; });
    if (!localStorage.getItem('scmsTodoDemo') && data.classes.length) {
        [['Midterm Exam', 'exam', 100, 2, 0, 'Covers everything from weeks 1 to 7.'], ['Weekly Quiz', 'quiz', 20, 1, 0, 'Short quiz on this week’s reading.'], ['Final Project Outline', 'project', 150, 12, 1, 'Outline your final project and list your sources.'], ['Reading Response', 'homework', 10, 6, 2, 'Write a one-page response to the assigned reading.']]
            .forEach(([title, type, points, days, ci, description], i) => data.assignments.push({ id: 'ad' + i, classId: (data.classes[ci] || data.classes[0]).id, title, description, due: plusDays(days), type, points, attachments: [], submissions: [], created: todayISO() }));
        localStorage.setItem('scmsTodoDemo', '1');
    }
    localStorage.setItem('scmsData', JSON.stringify(data));
}
/* ---------- Peer review ---------- */
async function ensurePeerDemo() {
    if (localStorage.getItem('scmsPeerDemo')) return;
    for (const [id, un, nm] of [['u_student2', 'student2', 'Priya Shah'], ['u_student3', 'student3', 'Marcus Webb']])
        if (!users.some(u => u.id === id || u.username === un)) users.push(await makeUser(id, un, nm, 'student', 'student123'));
    saveUsers();
    const a = data.assignments.find(x => x.id === 'a2');
    if (a) [['u_student2', 'Proposal on reducing food waste in campus dining halls.'], ['u_student3', 'Proposal on how study spaces affect exam performance.']].forEach(([st, note]) => {
        a.submissions = a.submissions || [];
        if (!a.submissions.some(s => s.student === st)) a.submissions.push({ student: st, date: todayISO(), files: [], note, grade: null, feedback: '' });
    });
    localStorage.setItem('scmsData', JSON.stringify(data)); localStorage.setItem('scmsPeerDemo', '1');
}
function assignPeers(aid, k) {
    const a = data.assignments.find(x => x.id === aid);
    if (!a) return 'Choose an assignment first.';
    const roster = (cls(a.classId) || {}).students || [], ids = [...new Set((a.submissions || []).map(s => s.student))].filter(id => roster.includes(id));
    if (ids.length < 2) return 'Peer review needs at least two enrolled students who have submitted this assignment. Add students on the class Roster tab.';
    k = Math.min(k, ids.length - 1);
    for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
    data.reviews = data.reviews.filter(r => r.assignmentId !== aid || r.status === 'done');
    let added = 0;
    ids.forEach((rv, i) => { for (let j = 1; j <= k; j++) { const au = ids[(i + j) % ids.length]; if (!data.reviews.some(r => r.assignmentId === aid && r.reviewer === rv && r.author === au)) data.reviews.push({ id: 'r' + Date.now() + (added++), assignmentId: aid, reviewer: rv, author: au, status: 'pending', rating: null, comments: '', date: null }); } });
    save();
    return `Assigned ${added} review${added === 1 ? '' : 's'} among ${ids.length} students.`;
}
const reviewPill = r => `<span class="status-pill ${r.status === 'done' ? 'graded' : 'todo'}">${r.status === 'done' ? 'Completed' : 'Pending'}</span>`;
const reviewTitle = r => { const a = data.assignments.find(x => x.id === r.assignmentId) || {}; return { a, title: escapeHtml(a.title || 'Assignment'), code: escapeHtml((cls(a.classId) || {}).code || '') }; };
function reviewCard(r) {
    const t = reviewTitle(r), sub = (t.a.submissions || []).find(s => s.student === r.author) || {};
    const form = isPreview() ? '' : `<form class="grade-form" data-review-form="${r.id}"><select name="rating" required aria-label="Rating out of 5"><option value="">Rating</option>${[5, 4, 3, 2, 1].map(n => `<option value="${n}" ${r.rating === n ? 'selected' : ''}>${n} / 5</option>`).join('')}</select><textarea name="comments" required placeholder="What worked well? What could be stronger?" aria-label="Comments">${escapeHtml(r.comments || '')}</textarea><button class="primary-button" type="submit">${r.status === 'done' ? 'Update review' : 'Submit review'}</button></form>`;
    return `<article class="submission-card"><div><h3>${t.title} <span style="color:#9a9caf;font-weight:400">· ${t.code}</span></h3><p>Work by ${escapeHtml(uname(r.author))} ${reviewPill(r)}</p>${sub.note ? `<p>${escapeHtml(sub.note)}</p>` : ''}${fileLinks(sub.files || []) || '<small>No file attached</small>'}</div>${form}</article>`;
}
function renderPeer() {
    const prof = role === 'professor', box = $('#peerList'), sel = $('#peerAssignment');
    $('#peerAssign').classList.toggle('hidden', !prof);
    $('#peerSubtitle').textContent = prof ? 'Assign classmates to review each other’s work and follow their progress.' : 'Review classmates’ work and read the feedback on yours.';
    if (prof) {
        const old = sel.value;
        sel.innerHTML = visAssignments().map(a => `<option value="${a.id}">${escapeHtml((cls(a.classId) || {}).code || '')} · ${escapeHtml(a.title)} (${(a.submissions || []).length} submitted)</option>`).join('');
        if ([...sel.options].some(o => o.value === old)) sel.value = old;
        const rows = data.reviews.filter(r => visAssignments().some(a => a.id === r.assignmentId)).map(r => { const t = reviewTitle(r); return `<tr><td>${t.title} <small>${t.code}</small></td><td>${escapeHtml(uname(r.reviewer))}</td><td>${escapeHtml(uname(r.author))}</td><td>${reviewPill(r)}</td><td>${r.status === 'done' ? r.rating + ' / 5 · ' + escapeHtml(r.comments) : '—'}</td></tr>`; }).join('');
        box.innerHTML = `<div class="panel"><div class="table-wrap"><table><thead><tr><th>Assignment</th><th>Reviewer</th><th>Reviewing</th><th>Status</th><th>Review</th></tr></thead><tbody>${rows || '<tr><td colspan="5">No reviews assigned yet. Pick an assignment above to start.</td></tr>'}</tbody></table></div></div>`;
        return;
    }
    const id = sid(), todo = data.reviews.filter(r => r.reviewer === id), got = data.reviews.filter(r => r.author === id && r.status === 'done');
    box.innerHTML = `<div class="section-heading"><div><h2>To review</h2><p>Work your professor assigned you. Your name is hidden from the author.</p></div></div><div class="submission-list">${todo.map(reviewCard).join('') || '<div class="empty-state">Nothing to review yet. Reviews appear here when your professor assigns them.</div>'}</div><div class="section-heading"><div><h2>Feedback on your work</h2><p>Comments from classmates, shown without names.</p></div></div>${got.map(r => { const t = reviewTitle(r); return `<article class="announcement-card"><div class="announcement-top"><span class="stat-icon lavender">★</span><div><h3>${t.title}</h3><small>Anonymous classmate · ${r.rating} / 5</small></div></div><p>${escapeHtml(r.comments)}</p></article>`; }).join('') || '<div class="empty-state">No peer feedback yet.</div>'}`;
}
{ const baseRender = render; render = function () { baseRender(); if (me) { renderPeer(); renderTodo(); } }; }
$('#peerAssignBtn').onclick = () => { $('#peerMsg').textContent = assignPeers($('#peerAssignment').value, Number($('#peerCount').value)); };
document.addEventListener('submit', e => {
    const f = e.target.closest('[data-review-form]'); if (!f) return; e.preventDefault();
    const r = data.reviews.find(x => x.id === f.dataset.reviewForm); if (isPreview() || !r || r.reviewer !== sid()) return;
    const fd = new FormData(f); r.rating = Number(fd.get('rating')); r.comments = String(fd.get('comments')).trim(); r.status = 'done'; r.date = todayISO(); save();
});
async function boot() {
    await loadUsers(); migrateSubmissions(); data.reviews = data.reviews || []; await ensurePeerDemo(); ensureRosters(); await ensureClassDb(); ensureTodoData();
    const id = localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY), u = users.find(x => x.id === id);
    if (u) startSession(u, !!localStorage.getItem(SESSION_KEY)); else showAuth();
}
boot();

