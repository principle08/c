const {render}=require('./_joseon/render');
module.exports=async(q,r)=>{
  try{
    const u=new URL(q.url,'http://x'),h=/^\/(jm|j)\/(.+)$/.exec(u.pathname);
    let p=(q.query&&q.query.p)||u.searchParams.getAll('p');if(Array.isArray(p))p=p.join('/');
    const b=await render(decodeURIComponent(h?h[2]:p),h?h[1]=='jm':u.searchParams.get('m')=='1');
    r.setHeader('Content-Type','image/png');r.setHeader('Cache-Control','public, max-age=31536000, s-maxage=31536000, immutable');r.setHeader('Access-Control-Allow-Origin','*');r.end(b);
  }catch(e){r.statusCode=500;r.setHeader('Cache-Control','no-store');r.end('render error')}
};
