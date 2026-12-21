const BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';
export function getToken(){return localStorage.getItem('revox_token')}
export function setSession(token,user){localStorage.setItem('revox_token',token);localStorage.setItem('revox_user',JSON.stringify(user))}
export function clearSession(){localStorage.removeItem('revox_token');localStorage.removeItem('revox_user')}
export function getUser(){try{return JSON.parse(localStorage.getItem('revox_user')||'null')}catch{return null}}
export async function api(path,options={}) {
 const headers={'Content-Type':'application/json',...(options.headers||{})};
 const token=getToken(); if(token) headers.Authorization=`Bearer ${token}`;
 const res=await fetch(`${BASE}${path}`,{...options,headers});
 const data=await res.json().catch(()=>({detail:'Unexpected server response'}));
 if(!res.ok) throw new Error(data.detail||'Request failed'); return data;
}

export async function apiUpload(path,formData) {
 const headers={}; const token=getToken(); if(token) headers.Authorization=`Bearer ${token}`;
 const res=await fetch(`${BASE}${path}`,{method:'POST',headers,body:formData});
 const data=await res.json().catch(()=>({detail:'Unexpected server response'}));
 if(!res.ok) throw new Error(data.detail||'Request failed'); return data;
}
