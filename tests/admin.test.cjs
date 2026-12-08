const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const defaults = require('../settings.json');
test('Admin settings register through the Flarum 2 extender and render all editable settings', () => {
  const modules = {}, fields = [];
  class ExtensionPage {
    saveSettings(){} buildSettingComponent(info){fields.push(info);return info;}
    submitButton(){return 'Save';}
  }
  class Admin {constructor(id){this.id=id;}page(cls){this.cls=cls;return this;}}
  const core={'admin/app':{forum:{attribute:()=> 'https://forum.example/subdir'},translator:{trans:key=>key}},'common/extenders/Admin':Admin,'admin/components/ExtensionPage':ExtensionPage,'common/components/Link':{component:(attrs,children)=>({attrs,children})}};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../js/dist/admin.js'),'utf8'),{module:{exports:{}},m:(tag,attrs,children)=>({tag,attrs,children}),flarum:{reg:{get:(_,name)=>core[name],add:(_,name,value)=>modules[name]=value}}});
  const admin=modules.admin.extend[0];
  assert.equal(admin.id,'el-choco-subforums');
  const content=new admin.cls().content();
  assert.equal(content.tag,'.container.EcSubforumsSettings');
  assert.deepEqual(fields.map(f=>f.setting.split('.').at(-1)).sort(),Object.keys(defaults).sort());
  for(const field of fields)assert.equal(field.default,defaults[field.setting.split('.').at(-1)]);
});
