"use strict";
// Add verified profile URLs here before making the portfolio public.
const profile = { email: "dharshanpatil5@gmail.com", github: "https://github.com/dharshanpatil", linkedin: "https://www.linkedin.com/in/dharshan-patil-ba62a3278/", resume: "" };

const caseStudies = {
  kubernetes: {
    title: "Kubernetes deployment & networking",
    status: "Hands-on academic / practice lab",
    summary: "A Kubernetes lab focused on understanding how a containerized web server runs, scales and communicates inside a cluster.",
    work: ["Created Nginx pods and deployments using Kubernetes resources.", "Worked with namespaces, selectors, labels, and multi-replica deployments.", "Exposed a deployment through a NodePort Service and explored pod-to-pod connectivity.", "Practiced changing image versions and inspecting Kubernetes resources with kubectl."],
    stack: ["Kubernetes","Nginx","kubectl","Linux"],
    next: "Add a version-controlled manifest repository, readiness and liveness probes, resource limits and a rolling-update demonstration."
  },
  containers: {
    title: "Containerized API & database",
    status: "Backend development prototype",
    summary: "A local REST API development environment using Python and containerized database services.",
    work: ["Developed FastAPI endpoints for user CRUD with SQLAlchemy.", "Ran PostgreSQL inside Docker and explored database connectivity from the application.", "Used Pydantic response models and worked through schema and validation issues.", "Explored Docker networking with MongoDB and Mongo Express in a separate exercise."],
    stack: ["Python","FastAPI","SQLAlchemy","Docker","PostgreSQL"],
    next: "Create a reproducible Docker Compose setup, automate database migrations, and add tests and a CI build."
  },
  resume: {
    title: "Resume parsing automation",
    status: "Prototype — integration setup in progress",
    summary: "A backend service design for turning PDF and Word resumes into structured candidate records for a recruitment workflow.",
    work: ["Set up a Java Spring Boot application with multipart upload endpoints.", "Designed document extraction for name, email, phone, organization and skills.", "Explored Apache Tika, PDFBox and Apache POI for text extraction.", "Worked on Google Sheets and Drive integration, including credential configuration."],
    stack: ["Java","Spring Boot","Apache Tika","Google Sheets API"],
    next: "Finish credential configuration, validate extraction accuracy on test resumes, and containerize the service. Avoid storing credentials in Git."
  },
  tracking: {
    title: "Real-time bus tracking backend",
    status: "Architecture and backend design",
    summary: "A proposed backend for BMTC bus tracking with a data model and service architecture to support location updates and trips.",
    work: ["Designed relational entities for buses, routes, stops and trips.", "Outlined authentication, user, trip and GPS endpoints.", "Explored Kafka as an event-streaming component for location updates.", "Planned JWT-based API authentication and MySQL persistence."],
    stack: ["Java","Spring Boot","MySQL","Kafka","JWT"],
    next: "Implement a working GPS simulator and event consumer, connect to the persisted data model, and create containerized integration tests."
  },
  travel: {
    title: "Travel marketplace backend",
    status: "MVP scope and schema planning",
    summary: "A marketplace concept connecting customers with multiple trip organizers, allowing customers to compare and enquire about trips.",
    work: ["Defined core requirements for customers and organizers.", "Planned organizer verification, trip listings, multiple departure dates and pickup locations.", "Specified favourites, reviews, search filters and enquiry workflows.", "Explored a relational database structure suitable for the MVP."],
    stack: ["SQL","Data modeling","REST APIs","Authentication"],
    next: "Implement the MVP backend and database migrations, secure organizer permissions and build a containerized development environment."
  }
};

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const nav = document.querySelector("#nav");
const menuToggle = document.querySelector("#menuToggle");
menuToggle.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(open));
});
nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
  nav.classList.remove("open"); menuToggle.setAttribute("aria-expanded", "false");
}));
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && nav.classList.contains("open")) {
    nav.classList.remove("open"); menuToggle.setAttribute("aria-expanded", "false"); menuToggle.focus();
  }
});
if ("IntersectionObserver" in window && !reducedMotion) {
  document.body.classList.add("motion-ready");
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {if(entry.isIntersecting){entry.target.classList.add("in-view"); observer.unobserve(entry.target);}});
  }, {threshold:0.12});
  document.querySelectorAll(".reveal").forEach(el=>observer.observe(el));
}
const sections = Array.from(document.querySelectorAll("main section[id]"));
let navTick = false;
window.addEventListener("scroll", () => {
  if(navTick)return;
  navTick=true;
  requestAnimationFrame(()=>{
    let current=sections[0].id;
    sections.forEach(s=>{if(s.getBoundingClientRect().top<=140)current=s.id;});
    nav.querySelectorAll("a").forEach(a=>{const active=a.hash==="#"+current;a.classList.toggle("active",active);if(active)a.setAttribute("aria-current","location");else a.removeAttribute("aria-current");});
    navTick=false;
  });
},{passive:true});

const filters=document.querySelectorAll(".filter");
const projects=document.querySelectorAll(".project");
filters.forEach(btn=>btn.addEventListener("click",()=>{
  filters.forEach(b=>{b.classList.toggle("active",b===btn);b.setAttribute("aria-pressed",String(b===btn));});
  let count=0;
  projects.forEach(p=>{const show=btn.dataset.filter==="all"||p.dataset.category.split(" ").includes(btn.dataset.filter);p.hidden=!show;if(show){count++;p.classList.add("in-view");}});
  document.querySelector("#projectCount").textContent=String(count).padStart(2,"0")+" PROJECTS";
}));
const dialog=document.querySelector("#projectDialog");
let lastTrigger=null;
function showProject(key, trigger){
  const p=caseStudies[key];
  if(!p)return;
  lastTrigger=trigger;
  const body=document.querySelector("#dialogBody");
  body.replaceChildren();
  const heading=document.createElement("h2");heading.textContent=p.title;heading.id="caseTitle";
  const state=document.createElement("span");state.className="dialog-state";state.textContent=p.status;
  const summary=document.createElement("p");summary.textContent=p.summary;
  const w=document.createElement("h3");w.textContent="Work explored";
  const ul=document.createElement("ul");p.work.forEach(item=>{const li=document.createElement("li");li.textContent=item;ul.append(li);});
  const stack=document.createElement("div");stack.className="tags";p.stack.forEach(t=>{const s=document.createElement("span");s.textContent=t;stack.append(s);});
  const n=document.createElement("h3");n.textContent="Next steps";
  const next=document.createElement("p");next.textContent=p.next;
  const foot=document.createElement("p");foot.className="dialog-foot";foot.textContent="Project source links will be added once repositories are ready to share.";
  body.append(state,heading,summary,w,ul,stack,n,next,foot);
  dialog.setAttribute("aria-labelledby","caseTitle");
  dialog.showModal();
  document.body.style.overflow="hidden";
}
document.querySelectorAll("[data-project]").forEach(btn=>btn.addEventListener("click",()=>showProject(btn.dataset.project,btn)));
document.querySelector("#closeDialog").addEventListener("click",()=>dialog.close());
dialog.addEventListener("click",e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
dialog.addEventListener("close",()=>{document.body.style.overflow="";lastTrigger?.focus();});

const terminal=document.querySelector("#terminalBody");
const nodes=[...document.querySelectorAll(".pipeline-node")];
const logs=[
  ["Initializing build...","info"],["✓ Source checked out","ok"],["✓ Build & tests passed","ok"],["✓ Container image created","ok"],["✓ Deployment ready · 3 replicas","ok"]
];
let timers=[];
function addLog(message, type){const div=document.createElement("div");if(type==="ok"){const mark=document.createElement("span");mark.className="log-ok";mark.textContent="✓ ";div.append(mark,document.createTextNode(message.slice(2)));}else{div.textContent=message;}terminal.append(div);}
function runPipeline(){
  timers.forEach(clearTimeout);timers=[];
  nodes.forEach(n=>n.classList.remove("done","running"));
  terminal.innerHTML='<div><span class="prompt">$</span> ./deploy --environment demo</div>';
  const step=idx=>{
    if(idx>0){nodes[idx-1].classList.remove("running");nodes[idx-1].classList.add("done");addLog(logs[idx][0],logs[idx][1]);}
    if(idx<4){nodes[idx].classList.add("running");timers.push(setTimeout(()=>step(idx+1),720));}
  };
  if(reducedMotion){nodes.forEach(n=>n.classList.add("done"));logs.slice(1).forEach(log=>addLog(...log));}else step(0);
}
document.querySelector("#replay").addEventListener("click",runPipeline);

// Portfolio splash is an illustrative terminal, not a real shell.
const bootScreen = document.querySelector("#bootScreen");
const siteContent = document.querySelector("#siteContent");
const bootEnter = document.querySelector("#bootEnter");
const bootAction = document.querySelector("#bootAction");
const bootProgress = document.querySelector("#bootProgress");
const bootStatus = document.querySelector("#bootStatus");
const bootPercent = document.querySelector("#bootPercent");
const bootProgressTrack = document.querySelector("#bootProgressTrack");
const bootProgressFill = document.querySelector("#bootProgressFill");
const bootLogs = document.querySelector("#bootLogs");
const bootState = document.querySelector("#bootState");
let introState = "waiting";
let introTimers = [];
let pendingAnchor = location.hash;
const bootSteps = [
  {progress:28, message:"Loading project case studies...", log:"Projects loaded"},
  {progress:62, message:"Mounting technical toolkit...", log:"Tech stack loaded"},
  {progress:100, message:"Launching portfolio...", log:"Portfolio ready"}
];

function setBootProgress(step) {
  bootStatus.textContent = step.message;
  bootPercent.textContent = step.progress + "%";
  bootProgressTrack.setAttribute("aria-valuenow", String(step.progress));
  bootProgressFill.style.width = step.progress + "%";
  const item = document.createElement("span");
  item.textContent = step.log;
  bootLogs.append(item);
}

function revealPortfolio() {
  if (introState !== "loading") return;
  introState = "leaving";
  bootState.textContent = "PORTFOLIO READY";
  bootScreen.classList.add("leaving");
  const finish = () => {
    document.documentElement.classList.remove("intro-active");
    siteContent.inert = false;
    siteContent.removeAttribute("aria-hidden");
    bootScreen.setAttribute("aria-hidden","true");
    introState = "complete";
    if (pendingAnchor && /^#[a-zA-Z][\w-]*$/.test(pendingAnchor)) {
      const anchor = document.getElementById(pendingAnchor.slice(1));
      if (anchor) {
        anchor.scrollIntoView({behavior:"instant",block:"start"});
        anchor.setAttribute("tabindex","-1");
        anchor.focus({preventScroll:true});
      } else {
        window.scrollTo({top:0,behavior:"instant"});
        document.querySelector("#heroTitle").focus({preventScroll:true});
      }
    } else {
      window.scrollTo({top:0,behavior:"instant"});
      document.querySelector("#heroTitle").focus({preventScroll:true});
    }
    runPipeline();
  };
  if (reducedMotion) finish();
  else introTimers.push(setTimeout(finish, 420));
}

function enterPortfolio() {
  if (introState !== "waiting") return;
  introState = "loading";
  bootScreen.classList.add("is-booting");
  bootAction.hidden = true;
  bootProgress.hidden = false;
  bootStatus.setAttribute("tabindex","-1");
  bootStatus.focus({preventScroll:true});
  bootState.textContent = "LOADING";
  if (reducedMotion) {
    bootSteps.forEach(setBootProgress);
    revealPortfolio();
    return;
  }
  bootSteps.forEach((step,index) => {
    introTimers.push(setTimeout(() => {
      setBootProgress(step);
      if (index === bootSteps.length - 1) {
        introTimers.push(setTimeout(revealPortfolio, 360));
      }
    }, 130 + index * 340));
  });
}

function showIntro({replay=false}={}) {
  introTimers.forEach(clearTimeout);
  introTimers = [];
  introState = "waiting";
  if (replay) pendingAnchor = "";
  bootAction.hidden = false;
  bootProgress.hidden = true;
  bootState.textContent = "AWAITING INPUT";
  bootStatus.textContent = "Initializing portfolio...";
  bootPercent.textContent = "0%";
  bootProgressTrack.setAttribute("aria-valuenow","0");
  bootProgressFill.style.width = "0";
  bootLogs.replaceChildren();
  bootScreen.classList.remove("leaving","is-booting");
  bootScreen.removeAttribute("aria-hidden");
  document.documentElement.classList.add("intro-active");
  bootEnter.focus({preventScroll:true});
  siteContent.inert = true;
  siteContent.setAttribute("aria-hidden","true");
}
bootEnter.addEventListener("click", enterPortfolio);
document.querySelector("#replayIntro").addEventListener("click",()=>showIntro({replay:true}));
document.addEventListener("keydown",event=>{
  if (introState === "waiting" && event.key === "Enter" && !event.repeat) {
    event.preventDefault();
    enterPortfolio();
  }
  if (introState !== "complete" && event.key === "Tab") {
    if (introState === "waiting") {
      event.preventDefault();
      bootEnter.focus({preventScroll:true});
    } else {
      event.preventDefault();
    }
  }
});
showIntro();
window.portfolioIntroReady = true;

const contactLinks=document.querySelector("#contactLinks");
const linkDefinitions=[["Email",profile.email?"mailto:"+profile.email:""],["GitHub",profile.github],["LinkedIn",profile.linkedin],["Résumé",profile.resume]];
for(const [label,href] of linkDefinitions){if(!href)continue;const a=document.createElement("a");a.textContent=label;a.href=href;if(!href.startsWith("mailto:")){a.target="_blank";a.rel="noopener noreferrer";}contactLinks.append(a);}
if(linkDefinitions.every(x=>x[1]))document.querySelector("#contactNote").hidden=true;
document.querySelector("#copyProfile").addEventListener("click",async()=>{
  const copy="Dharshan Patil — DevOps & Backend Developer\nComputer science engineering | India.\nFocus: Linux, Docker, Kubernetes, Java, Spring Boot, Python, REST APIs and SQL.\nPortfolio: "+location.href.split("#")[0];
  const status=document.querySelector("#copyStatus");
  try{await navigator.clipboard.writeText(copy);status.textContent="Portfolio introduction copied.";}catch{const field=document.createElement("textarea");field.value=copy;field.setAttribute("aria-label","Portfolio introduction");field.style.position="fixed";field.style.top="0";field.style.left="0";document.body.append(field);field.select();const success=document.execCommand("copy");field.remove();status.textContent=success?"Portfolio introduction copied.":"Clipboard unavailable. Please copy the website address instead.";}
});
