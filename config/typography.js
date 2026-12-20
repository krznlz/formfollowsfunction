const HtmlWebpackPlugin = require('html-webpack-plugin')
const {parse} = require('parse5')

const preposition = /(?<![\p{L}\d_])(?:без|в|во|для|до|за|из|из-за|к|ко|между|на|над|о|об|от|по|под|при|про|с|со|у|через|и|а|но)[\t\n\r ]+(?=[а-яёa-z0-9«(])/giu
const prose = new Set(['p','li','dd','figcaption','blockquote','h1','h2','h3','h4'])

// Change only visible Russian copy. Keep URLs, inline drawings and the exact
// serialization of attributes intact, including in the layered SVG plans.
function typography(html) {
  const page=parse(html,{sourceCodeLocationInfo:true})
  const changes=[]
  function visit(node,ending=false) {
    if(['head','script','style','svg','code','pre','textarea'].includes(node.tagName))return
    if(node.nodeName==='#text'){
      if(!/[а-яё]/iu.test(node.value))return
      const {startOffset,endOffset}=node.sourceCodeLocation
      const original=html.slice(startOffset,endOffset)
      let text=original.replace(preposition,match=>match.trimEnd()+'\u00a0')
      if(ending && !/(?:\.\.|\b\d+|(?:^|\s)(?:г|ул|др|руб|тыс|т\. д|т\. п))\.\s*$/iu.test(text))
        text=text.replace(/\.(\s*)$/,'$1')
      if(text!==original)changes.push({startOffset,endOffset,text})
      return
    }
    const children=node.childNodes||[]
    const last=children.findLast(child=>child.nodeName!=='#comment' && (child.nodeName!=='#text'||child.value.trim()))
    for(const child of children)visit(child,(ending||prose.has(node.tagName)) && child===last)
  }
  visit(page)
  let result='', end=0
  for(const change of changes){
    result+=html.slice(end,change.startOffset)+change.text
    end=change.endOffset
  }
  return result+html.slice(end)
}

module.exports=class Typography {
  apply(compiler){
    compiler.hooks.compilation.tap('Typography',compilation=>{
      HtmlWebpackPlugin.getHooks(compilation).beforeEmit.tap('Typography',data=>{
        data.html=typography(data.html)
        return data
      })
    })
  }
}
