const fs=require('node:fs');
const path=require('node:path');

const root=__dirname;
const client=path.join(root,'dist','client');
const output=path.join(root,'dist-pages');
if(!fs.existsSync(path.join(client,'index.html')))throw new Error('Run node build.cjs before building GitHub Pages output.');
if(path.dirname(output)!==root)throw new Error('Unsafe Pages output path.');
fs.rmSync(output,{recursive:true,force:true});
fs.cpSync(client,output,{recursive:true});

const replaceRequired=(value,from,to,label)=>{
  if(!value.includes(from))throw new Error('Expected '+label+' text was not found.');
  return value.replaceAll(from,to);
};

let home=fs.readFileSync(path.join(output,'index.html'),'utf8');
home=replaceRequired(home,
  '打開網址就可以直接遊玩，毋須登入或下載。',
  '毋須登入。最佳成績會喺本機保留，亦可選擇將成績放上公開排行榜。每關顯示前十名。',
  'Pages score notice');

fs.writeFileSync(path.join(output,'index.html'),home.replace('<body>','<body data-pfap-static>'));

fs.writeFileSync(path.join(output,'metrics.html'),'<!doctype html><html lang="zh-HK"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>戶口三位數 · 成效</title><p><a href="https://lost-found-money-journey.cottonpatch1.chatgpt.site/metrics.html">開啟私人成效面板 / Open team metrics</a></p></html>');
fs.rmSync(path.join(output,'metrics.js'),{force:true});
const slideFile=path.join(output,'presentation.js');
let slides=fs.readFileSync(slideFile,'utf8');
slides=replaceRequired(slides,'跑酷與飛行設有所有玩家共享的線上排行榜。','五款遊戲都有公開排行榜，玩家可自行選擇發布成績。','Chinese slide leaderboard copy');
slides=replaceRequired(slides,'Running and flying have a shared online leaderboard.','All five games have public leaderboards with optional score publishing.','English slide leaderboard copy');
fs.writeFileSync(slideFile,slides);

const appFile=path.join(output,'app.js');
let app=fs.readFileSync(appFile,'utf8');
app=replaceRequired(app,
  '開啟公開成績後，排行榜會顯示暱稱、遊戲、模式、成績及遊玩時間，並使用匿名 cookie 識別此瀏覽器。你可以刪除由此瀏覽器發布嘅成績；阿俊嘅故事存檔留喺本機。',
  '開啟公開成績後，排行榜會顯示暱稱、遊戲、模式、成績及遊玩時間。此瀏覽器用匿名代碼管理所發布嘅成績。',
  'Pages privacy copy');

fs.writeFileSync(appFile,app);

for(const game of ['runner','jet']){
  const htmlFile=path.join(output,'games',game,'index.html');
  let html=fs.readFileSync(htmlFile,'utf8');
  html=replaceRequired(html,'<link rel="stylesheet" href="../leaderboard.css"><script src="../leaderboard.js"></script>','','disabled shared leaderboard');
  fs.writeFileSync(htmlFile,html);
  const jsFile=path.join(output,'games',game,'app.js');
  let bundle=fs.readFileSync(jsFile,'utf8');
  if(/fetch\(["'`]\/api\/(?:leaderboard|runs\/)/.test(bundle))throw new Error('Unexpected leaderboard API request in '+game+' bundle.');
  fs.writeFileSync(jsFile,bundle);
}
for(const file of ['leaderboard.js','leaderboard.css']){
  const target=path.join(output,'games',file);
  if(fs.existsSync(target))fs.unlinkSync(target);
}

if(fs.readdirSync(output,{recursive:true}).some(name=>String(name).startsWith('server/')))throw new Error('Pages output must be static-only.');
const syntheticPatterns = [[90,2,4,2,4,"Never","Stops after a few days"],[70,3,4,3,4,"Stops after a few days","Stops after a few days"],[60,2,3,3,4,"Never","Never"],[50,3,4,2,3,"Stops after a few days","Stops after a few days"],[40,4,4,4,4,"Tracks consistently","Tracks consistently"],[25,5,5,4,5,"Tracks consistently","Tracks consistently"],[15,4,3,4,3,"Stops after a few days","Stops after a few days"]];
const syntheticBeforeOnly = [[20,1,1,"Never"],[32,2,2,"Never"],[20,3,3,"Stops after a few days"],[10,5,5,"Tracks consistently"]];
const syntheticRows = ['simulated_participant,phase,spending_awareness,true_cost_recognition,expense_tracking'];
let syntheticParticipant = 0;
for (const [count,spendingPre,spendingPost,costPre,costPost,trackingPre,trackingPost] of syntheticPatterns) {
  for (let index = 0; index < count; index++) {
    const key = 'TEST-' + (++syntheticParticipant);
    syntheticRows.push([key,'pre',spendingPre,costPre,trackingPre].join(','));
    syntheticRows.push([key,'post',spendingPost,costPost,trackingPost].join(','));
  }
}
for (const [count,spending,cost,tracking] of syntheticBeforeOnly) {
  for (let index = 0; index < count; index++) {
    const key = 'TEST-' + (++syntheticParticipant);
    syntheticRows.push([key,'pre',spending,cost,tracking].join(','));
  }
}
fs.writeFileSync(path.join(output,'survey-test-data.csv'),syntheticRows.join('\r\n') + '\r\n');
fs.writeFileSync(path.join(output,'survey-test.html'),"<!doctype html>\n<html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><meta name=\"robots\" content=\"noindex\"><title>PFAP synthetic survey test</title>\n<style>body{font:1rem/1.5 system-ui,sans-serif;color:#142b25;background:#f5f8f6;margin:0}main{max-width:68rem;margin:auto;padding:2rem 1rem 3rem}h1,h2{line-height:1.2}a{color:#155848}nav{display:flex;gap:1.25rem;flex-wrap:wrap}.table{overflow:auto}table{width:100%;border-collapse:collapse;background:white}th,td{text-align:left;padding:.55rem .75rem;border-bottom:1px solid #dce6e1}th{background:#e6f0eb}h2{margin-top:2rem}</style></head>\n<body><main><h1>PFAP synthetic survey test</h1><p><strong>Test data only.</strong> All responses are simulated. Exclude these results from booth reporting.</p>\n<p>432 pre-surveys, 350 post-surveys, 782 total submissions.</p><nav><a href=\"./\">PFAP home</a><a href=\"survey-test-data.csv\" download>Download synthetic responses (CSV)</a></nav>\n<h2>Expected dashboard results</h2><div class=\"table\"><table><thead><tr><th scope=\"col\">Metric</th><th scope=\"col\">Pre-survey</th><th scope=\"col\">Post-survey</th></tr></thead><tbody><tr><td>Average spending awareness</td><td>2.87</td><td>3.86</td></tr><tr><td>Average recognition of true costs</td><td>2.83</td><td>3.89</td></tr><tr><td>Consistent expense tracking</td><td>65</td><td>65</td></tr></tbody></table></div>\n<h2>Matched responses (350 pairs)</h2><div class=\"table\"><table><thead><tr><th scope=\"col\">Count</th><th scope=\"col\">Spending pre</th><th scope=\"col\">Spending post</th><th scope=\"col\">True cost pre</th><th scope=\"col\">True cost post</th><th scope=\"col\">Tracking pre</th><th scope=\"col\">Tracking post</th></tr></thead><tbody><tr><td>90</td><td>2</td><td>4</td><td>2</td><td>4</td><td>Never</td><td>Stops after a few days</td></tr><tr><td>70</td><td>3</td><td>4</td><td>3</td><td>4</td><td>Stops after a few days</td><td>Stops after a few days</td></tr><tr><td>60</td><td>2</td><td>3</td><td>3</td><td>4</td><td>Never</td><td>Never</td></tr><tr><td>50</td><td>3</td><td>4</td><td>2</td><td>3</td><td>Stops after a few days</td><td>Stops after a few days</td></tr><tr><td>40</td><td>4</td><td>4</td><td>4</td><td>4</td><td>Tracks consistently</td><td>Tracks consistently</td></tr><tr><td>25</td><td>5</td><td>5</td><td>4</td><td>5</td><td>Tracks consistently</td><td>Tracks consistently</td></tr><tr><td>15</td><td>4</td><td>3</td><td>4</td><td>3</td><td>Stops after a few days</td><td>Stops after a few days</td></tr></tbody></table></div>\n<h2>Pre-survey only (82 responses)</h2><div class=\"table\"><table><thead><tr><th scope=\"col\">Count</th><th scope=\"col\">Spending pre</th><th scope=\"col\">True cost pre</th><th scope=\"col\">Tracking pre</th></tr></thead><tbody><tr><td>20</td><td>1</td><td>1</td><td>Never</td></tr><tr><td>32</td><td>2</td><td>2</td><td>Never</td></tr><tr><td>20</td><td>3</td><td>3</td><td>Stops after a few days</td></tr><tr><td>10</td><td>5</td><td>5</td><td>Tracks consistently</td></tr></tbody></table></div>\n</main></body></html>");

console.log('Built GitHub Pages edition in dist-pages/; the homepage handles shared leaderboard requests.');

