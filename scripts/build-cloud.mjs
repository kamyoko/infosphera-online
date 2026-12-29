import {mkdirSync,copyFileSync} from 'node:fs';
import {dirname} from 'node:path';
const assets=['index.html','admin.html','guide.html','favicon.svg','css/school.css','css/admin.css',
  'js/demo.js','js/admin.js','js/school.js','js/studio.js','js/dismiss.js',
  ...['','2','3'].map(n=>'images/main_banner'+n+'.webp'),
  ...['ivanov','lubutova','smirnov','ginzburg'].map(n=>'teachers/'+n+'-min.jpg')];
for(const file of assets){
  mkdirSync(dirname('dist/'+file),{recursive:true});
  copyFileSync('public/'+file,'dist/'+file);
}
