'use client';
import { useEffect,useRef,useState } from 'react';
import { apiRequest } from './api-client';
import { useAuth } from '../contexts/AuthContext';
export function useTutor(){
    const {user}=useAuth(),actor=user?.id || '';
    const [messages,setMessages]=useState([]),[status,setStatus]=useState('ready'),[error,setError]=useState(''),[history,setHistory]=useState([]),[premium,setPremium]=useState(false),[saveNotice,setSaveNotice]=useState('');
    const owner=useRef(actor),stateOwner=useRef(actor),generation=useRef(0),operation=useRef(0),historyVersion=useRef(0),busy=useRef(false),alive=useRef(true),conversation=useRef(null),savedAt=useRef(null),messageState=useRef([]);
    const activeResponse=useRef(null);
    if(owner.current!==actor){owner.current=actor;generation.current++;operation.current++;historyVersion.current++;busy.current=false;}
    const current=(id,version,attempt)=>alive.current && owner.current===id && generation.current===version && (attempt===undefined || operation.current===attempt);
    const ownsAccount=()=>alive.current && owner.current===actor && stateOwner.current===actor;
    const updateMessages=value=>{messageState.current=value;setMessages(value);};
    const refreshHistory=async(id,version)=>{
        const request=++historyVersion.current;
        try{const data=await apiRequest('/api/tutor-history',{action:'list'});if(current(id,version)&&historyVersion.current===request)setHistory(data.conversations || []);}catch{}
    };
    useEffect(()=>{alive.current=true;return()=>{alive.current=false;operation.current++;historyVersion.current++;activeResponse.current?.abort();};},[]);
    useEffect(()=>{
        activeResponse.current?.abort();
        const version=generation.current;stateOwner.current=actor;conversation.current=null;savedAt.current=null;updateMessages([]);setHistory([]);setPremium(false);setError('');setSaveNotice('');busy.current=false;setStatus('ready');
        if(actor)apiRequest('/api/premium',{action:'status'}).then(data=>{if(current(actor,version)){setPremium(data.premium);if(data.premium)refreshHistory(actor,version);}}).catch(()=>{});
    },[actor]);
    const clearConversation=()=>{conversation.current=null;savedAt.current=null;updateMessages([]);setError('');setSaveNotice('');};
    const newConversation=()=>{if(!ownsAccount())return;activeResponse.current?.abort();operation.current++;busy.current=false;setStatus('ready');clearConversation();};
    const sendMessage=async (message,options={})=>{
        if(!ownsAccount() || busy.current || !message.content?.trim())return;
        const version=generation.current,attempt=++operation.current,previous=messageState.current;
        const controller=new AbortController(), responseId=crypto.randomUUID();
        activeResponse.current=controller;
        busy.current=true;setStatus('submitted');setError('');
        const next=[...previous,{id:crypto.randomUUID(),role:'user',content:message.content.trim()}];updateMessages(next);
        try{
            let partial='';
            const data=await apiRequest('/api/chat',{messages:next.slice(-20).map(({role,content})=>({role,content})),conversationId:conversation.current,savedAt:savedAt.current,mode:options.mode,context:options.context,studyRecord:options.studyRecord},{
                signal:controller.signal,
                onDelta(text){
                    if(!current(actor,version,attempt))return;
                    partial+=text;setStatus('streaming');updateMessages([...next,{id:responseId,role:'assistant',content:partial}]);
                },
            });
            if(current(actor,version,attempt)){updateMessages([...next,{id:responseId,role:'assistant',content:data.response}]);conversation.current=data.conversationId;savedAt.current=data.savedAt;setSaveNotice(data.saveWarning || (data.conversationId?'Saved to your private Premium history.':''));if(data.conversationId)refreshHistory(actor,version);}
        }catch(issue){if(current(actor,version,attempt)){updateMessages(previous);setError(issue.message);}throw issue;}
        finally{if(activeResponse.current===controller)activeResponse.current=null;if(current(actor,version,attempt)){busy.current=false;setStatus('ready');}}
    };
    const openConversation=async id=>{
        if(!ownsAccount())return;
        const version=generation.current,attempt=++operation.current;busy.current=true;setStatus('submitted');setError('');
        try{const data=await apiRequest('/api/tutor-history',{action:'load',id});if(current(actor,version,attempt)){conversation.current=data.id;savedAt.current=data.updated_at;updateMessages(data.messages.map(message=>({...message,id:crypto.randomUUID()})));setSaveNotice('Continuing your saved conversation.');}}
        catch(issue){if(current(actor,version,attempt))setError(issue.message);}
        finally{if(current(actor,version,attempt)){busy.current=false;setStatus('ready');}}
    };
    const deleteConversation=async id=>{
        if(!ownsAccount())return;
        const version=generation.current,attempt=++operation.current;busy.current=true;setStatus('submitted');setError('');
        try{await apiRequest('/api/tutor-history',{action:'delete',id});if(current(actor,version)){if(current(actor,version,attempt)&&conversation.current===id)clearConversation();refreshHistory(actor,version);}}
        catch(issue){if(current(actor,version,attempt))setError(issue.message);}
        finally{if(current(actor,version,attempt)){busy.current=false;setStatus('ready');}}
    };
    const ownsState=stateOwner.current===actor;
    return {messages:ownsState?messages:[],status:ownsState?status:'ready',error:ownsState?error:'',history:ownsState?history:[],premium:ownsState&&premium,saveNotice:ownsState?saveNotice:'',sendMessage,newConversation,openConversation,deleteConversation};
}
