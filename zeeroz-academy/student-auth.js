import { createUserWithEmailAndPassword, signInWithEmailAndPassword, sendEmailVerification, updateProfile, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { doc, getDoc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const $ = (id) => document.getElementById(id);
let mode = "login";
const form = $("authForm"), message = $("message"), submit = $("submitBtn");
function show(text, error=false){message.textContent=text;message.className="message"+(error?" error":"");message.style.display="block"}
function setMode(next){
  mode=next; $("loginTab").classList.toggle("active",mode==="login");$("registerTab").classList.toggle("active",mode==="register");
  $("nameWrap").hidden=mode!=="register";$("fullName").required=mode==="register";
  $("formTitle").textContent=mode==="login"?"Welcome back":"Create your student account";
  $("formSub").textContent=mode==="login"?"Sign in to continue learning.":"Join Zeeroz Academy and start your learning journey.";
  submit.textContent=mode==="login"?"Sign in securely":"Create student account";$("password").autocomplete=mode==="login"?"current-password":"new-password";message.style.display="none";
}
$("loginTab").addEventListener("click",()=>setMode("login"));$("registerTab").addEventListener("click",()=>setMode("register"));
async function getFirebase(){
 if(window.ZeerozFirebase){
  const fb=window.ZeerozFirebase;
  if(fb.ready)await fb.ready;
  return fb;
 }
 const fb=await new Promise(resolve=>{
  window.addEventListener("zeeroz-firebase-ready",()=>resolve(window.ZeerozFirebase),{once:true});
 });
 if(fb?.ready)await fb.ready;
 return fb;
}
function friendly(error){
 const code=error?.code||"";
 if(code.includes("email-already-in-use"))return "This email already has an account. Please sign in.";
 if(code.includes("invalid-credential")||code.includes("wrong-password")||code.includes("user-not-found"))return "Email or password is incorrect.";
 if(code.includes("weak-password"))return "Please choose a stronger password (at least 8 characters).";
 if(code.includes("network-request-failed"))return "Network problem. Check your internet and try again.";
 if(code.includes("operation-not-allowed"))return "Email/Password sign-in is not enabled yet in Firebase Console.";
 return error?.message||"Something went wrong. Please try again.";
}
async function finishGoogleUser(user){
 const fb=window.ZeerozFirebase;
 const profileRef=doc(fb.db,"profiles",user.uid);
 const profile=await getDoc(profileRef);
 if(!profile.exists()){
  await setDoc(profileRef,{uid:user.uid,email:user.email||"",displayName:user.displayName||"",role:"student",createdAt:serverTimestamp(),updatedAt:serverTimestamp()});
 }
 const token=await user.getIdTokenResult(true);
 location.href=token.claims.admin===true?"./creator-hub.html":"./student-dashboard.html";
}
(async()=>{
 try{
  const fb=await getFirebase();
  if(!fb)return;
  const result=await getRedirectResult(fb.auth);
  if(result?.user)await finishGoogleUser(result.user);
 }catch(error){
  const code=error?.code||"";
  if(code.includes("unauthorized-domain"))show("This website domain is not authorised in Firebase Authentication. Add gahejodev.github.io in Authorized domains.",true);
  else if(code.includes("operation-not-allowed"))show("Google sign-in is not enabled in Firebase Authentication → Sign-in method.",true);
  else show(friendly(error),true);
 }
})();
$("googleSignIn").addEventListener("click",async()=>{
 const button=$("googleSignIn");
 button.disabled=true;message.style.display="none";
 try{
  const fb=await getFirebase();if(!fb)throw new Error("Firebase could not initialise. Refresh the page and try again.");
  const provider=new GoogleAuthProvider();
  provider.setCustomParameters({prompt:"select_account"});
  try{
   // Popup is more reliable on GitHub Pages because it avoids redirect-storage
   // partitioning in browsers that restrict third-party Firebase auth storage.
   const credential=await signInWithPopup(fb.auth,provider);
   await finishGoogleUser(credential.user);
  }catch(popupError){
   const code=popupError?.code||"";
   if(code.includes("popup-blocked")||code.includes("operation-not-supported-in-this-environment")){
    await signInWithRedirect(fb.auth,provider);
    return;
   }
   throw popupError;
  }
 }catch(error){
  const code=error?.code||"";
  if(code.includes("unauthorized-domain"))show("Google sign-in domain is not authorised. In Firebase Console → Authentication → Settings → Authorized domains, add gahejodev.github.io.",true);
  else if(code.includes("operation-not-allowed"))show("Google provider is disabled. In Firebase Console → Authentication → Sign-in method, enable Google and save.",true);
  else if(code.includes("network-request-failed"))show("Internet connection issue. Check your connection and try Google sign-in again.",true);
  else if(code.includes("popup-closed-by-user"))show("Google sign-in was closed before completion. Please try again.",true);
  else show(friendly(error),true);
  button.disabled=false;
 }
});

form.addEventListener("submit",async(e)=>{
 e.preventDefault();submit.disabled=true;message.style.display="none";
 try{
  const fb=await getFirebase();if(!fb)throw new Error("Firebase could not initialise. Refresh the page and try again.");
  const email=$("email").value.trim().toLowerCase(),password=$("password").value;
  if(mode==="register"){
   const name=$("fullName").value.trim();if(!name)throw new Error("Please enter your full name.");
   const cred=await createUserWithEmailAndPassword(fb.auth,email,password);
   await updateProfile(cred.user,{displayName:name});
   await setDoc(doc(fb.db,"profiles",cred.user.uid),{uid:cred.user.uid,email:cred.user.email,displayName:name,role:"student",createdAt:serverTimestamp(),updatedAt:serverTimestamp()});
   await sendEmailVerification(cred.user);
   await fb.auth.signOut();setMode("login");show("Account created. A verification email has been sent. Verify your email before signing in.");
  }else{
   const cred=await signInWithEmailAndPassword(fb.auth,email,password);
   if(!cred.user.emailVerified){await sendEmailVerification(cred.user);await fb.auth.signOut();throw new Error("Please verify your email first. A fresh verification email has been sent.");}
   const snap=await getDoc(doc(fb.db,"profiles",cred.user.uid));
   if(!snap.exists()){
    await setDoc(doc(fb.db,"profiles",cred.user.uid),{uid:cred.user.uid,email:cred.user.email||email,displayName:cred.user.displayName||"",role:"student",createdAt:serverTimestamp(),updatedAt:serverTimestamp()});
   }
   const token=await cred.user.getIdTokenResult(true);
   location.href=token.claims.admin===true?"./creator-hub.html":"./student-dashboard.html";
  }
 }catch(error){show(friendly(error),true)}finally{submit.disabled=false}
});
