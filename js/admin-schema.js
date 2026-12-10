// Describes every editable section of the dashboard.
// To add a field later: add one line to "fields" AND add the column in Supabase.
// type: text | textarea | date | number | image | file | images (comma separated URLs)
window.ADMIN_SECTIONS = {
  projects: { label: "Projects", fields: [
    ["title","Title","text"],["slug","URL name (e.g. my-first-app, no spaces)","text"],["description","Short description","textarea"],
    ["overview","Overview","textarea"],["problem","Problem statement","textarea"],["features","Features (one per line)","textarea"],
    ["technologies","Technologies (comma separated)","text"],["process","Development process","textarea"],
    ["image_url","Cover image","image"],["screenshots","Screenshots (upload several)","images"],
    ["github_url","GitHub link","text"],["demo_url","Live demo link","text"],["status","Status (Idea / In progress / Completed)","text"]] },
  achievements: { label: "Achievements & Certificates", fields: [
    ["title","Title","text"],["organization","Issuing organization","text"],["date","Date","date"],["description","Description","textarea"],
    ["file_url","Certificate (image or PDF)","file"],["verify_url","Verification link (optional)","text"]] },
  skills: { label: "Skills", fields: [["category","Category (Programming, Database...)","text"],["name","Skill name","text"]] },
  education: { label: "Education", fields: [["title","Title","text"],["subtitle","Subtitle","text"],["details","Details","textarea"],["sort_order","Order (1,2,3)","number"]] },
  ai_lab: { label: "AI Lab", fields: [["title","Title","text"],["description","Description","textarea"],["image_url","Image","image"],["link_url","Link","text"]] },
  posts: { label: "Learning Journal", fields: [["title","Title","text"],["category","Categories (comma separated)","text"],["body","Write your post","textarea"],["image_url","Cover image","image"]] },
  site_content: { label: "About, Profile & Settings", key: "key", noPublish: true, fields: [
    ["key","Key (hero_text, about_intro, about_who, about_code, about_ai, about_tm, about_now, about_next)","text"],["value","Text","textarea"]] },
  messages: { label: "Messages (read only)", readOnly: true, noPublish: true, fields: [["name","Name","text"],["email","Email","text"],["message","Message","textarea"]] },
};
