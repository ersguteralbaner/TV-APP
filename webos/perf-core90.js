(function(root){
function windowFor(count,top,height,row,overscan=5){let first=Math.max(0,Math.floor(top/row)-overscan),last=Math.min(count,Math.ceil((top+height)/row)+overscan);return {first:Math.min(first,count),last:Math.max(Math.min(first,count),last)}}
const index=new WeakMap();function current(a,t){let monotonic=index.get(a);if(monotonic===undefined){monotonic=a.every((p,i)=>!i||a[i-1].end<=p.end);index.set(a,monotonic)}if(!monotonic)return a.find(p=>p.start<=t&&p.end>t);let lo=0,hi=a.length;while(lo<hi){let mid=(lo+hi)>>1;if(a[mid].end<=t)lo=mid+1;else hi=mid}return a[lo]&&a[lo].start<=t?a[lo]:undefined}
root.PerfCore90={windowFor,current};if(typeof module!=='undefined')module.exports=root.PerfCore90;
})(typeof window!=='undefined'?window:globalThis);
