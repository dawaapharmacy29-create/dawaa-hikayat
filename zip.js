function storyZip(){
 const table=Uint32Array.from({length:256},(_,i)=>{let v=i;for(let k=0;k<8;k++)v=(v&1)?(v>>>1)^0xedb88320:v>>>1;return v>>>0});
 const files=[],index=[];let offset=0,bytes=0;
 function header(size){
  const data=new Uint8Array(size),view=new DataView(data.buffer);
  return {data,u16:(i,v)=>view.setUint16(i,v,true),u32:(i,v)=>view.setUint32(i,v,true)};
 }
 function add(name,bin){
  const chars=new TextEncoder().encode(name),n=chars.length,len=bin.length;
  let crc=0xffffffff;for(let i=0;i<len;i++)crc=(crc>>>8)^table[(crc^bin[i])&255];crc=(crc^0xffffffff)>>>0;
  const now=new Date(),dt=((now.getFullYear()-1980)<<9)|((now.getMonth()+1)<<5)|now.getDate(),tm=(now.getHours()<<11)|(now.getMinutes()<<5)|(now.getSeconds()>>1);
  const h=header(30);h.u32(0,0x04034b50);h.u16(4,20);h.u16(6,0x800);h.u16(10,tm);h.u16(12,dt);h.u32(14,crc);h.u32(18,len);h.u32(22,len);h.u16(26,n);
  files.push(h.data,chars,bin);
  const c=header(46);c.u32(0,0x02014b50);c.u16(4,20);c.data.set(h.data.subarray(4),6);c.u32(42,offset);
  index.push(c.data,chars);offset+=30+n+len;bytes+=46+n;
 }
 function blob(){
  const end=header(22);end.u32(0,0x06054b50);end.u16(8,index.length/2);end.u16(10,index.length/2);end.u32(12,bytes);end.u32(16,offset);
  return new Blob([...files,...index,end.data],{type:'application/zip'});
 }
 return {add,blob};
}
