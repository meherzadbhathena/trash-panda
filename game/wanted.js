/* Draw the same souvenir on screen and in the shared PNG. No result data leaves
   the device until the player chooses a recipient in the system share sheet. */
(() => {
  'use strict'
  const files = new WeakMap()
  const art = src => new Promise(resolve => {
    if (!src) return resolve(null)
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => resolve(null)
    image.src = src
  })

  const ink = '#241840', red = '#b12a37', ivory = '#fff5dc'
  async function paint(canvas, data) {
    files.delete(canvas)
    const [hero, hat, food, logo, shot] = await Promise.all([
      art(data.hero), art(data.hat), art(data.food), art('art/logo.webp'), art(data.shot),
      document.fonts?.load('bold 60px Snack').catch(() => {})
    ])
    canvas.width = 1320
    canvas.height = 800
    const c = canvas.getContext('2d')
    c.lineJoin = c.lineCap = 'round'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    const haul = '$' + Math.round(Number(data.haul) || 0).toLocaleString('en-US')
    const crime = 'Grand theft ' + data.foodName
    canvas.setAttribute('role','img')
    canvas.setAttribute('aria-label', (data.pair ? data.pair + '. ' : '') + 'Wanted! ' + data.alias + ' for ' + crime +
      ' at ' + data.location + '. Haul ' + haul + '. Sentenced to ' + data.sentence + '.')
    function rect(x, y, width, height, radius, color) {
      c.beginPath()
      if (c.roundRect) c.roundRect(x, y, width, height, radius)
      else c.rect(x, y, width, height)
      c.fillStyle = color
      c.fill()
    }
    function line(x, y, x2, y2, width, color) {
      c.beginPath()
      c.moveTo(x, y); c.lineTo(x2, y2)
      c.lineWidth = width; c.strokeStyle = color; c.stroke()
    }
    function gradient(x, y, x2, y2, ...colors) {
      const g = c.createLinearGradient(x, y, x2, y2)
      colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
      return g
    }
    function label(text, x, y, size, limit, color, weight = .03, edge = color) {
      c.font = 'bold ' + size + 'px Snack, sans-serif'
      c.fillStyle = color
      if (weight) {
        c.lineWidth = size * weight
        c.strokeStyle = edge
        c.strokeText(text, x, y, limit)
      }
      c.fillText(text, x, y, limit)
    }
    function star(x, y, size, color) {
      c.fillStyle=color
      c.beginPath()
      for (let i=0;i<8;i++) {
        const angle=i*Math.PI/4, r=i%2 ? size*.32 : size
        c.lineTo(x+Math.cos(angle)*r, y+Math.sin(angle)*r)
      }
      c.closePath(); c.fill()
    }
    function image(item, x, y, width, angle = 0) {
      const h = width * item.naturalHeight / item.naturalWidth
      c.save()
      c.translate(x,y)
      c.rotate(angle)
      c.drawImage(item,-width/2,-h/2,width,h)
      c.restore()
    }

    // Gilt edge and a light paper grain, kept stable across repaints.
    rect(0,0,1320,800,0,ink)
    rect(8,8,1304,784,26,'#aa5d3b')
    rect(8,8,1304,772,26,gradient(32,0,1280,785,'#f9c86c','#fff0bc','#edb661'))
    rect(23,23,1274,743,20,'#925037')
    rect(29,29,1262,731,16,gradient(40,0,1200,800,'#ffe8a7','#fff3d1','#ffd98e'))
    let seed=67
    const rand=()=>((seed=(seed*16807)%2147483647)/2147483647)
    c.fillStyle='#97492616'
    for (let i=0;i<3100;i++) c.fillRect(30+1256*rand(),30+725*rand(),1+rand()*3,1+rand()*2)

    // Tilted booking photo and height chart.
    c.save()
    c.translate(347,395)
    c.rotate(-.052)
    rect(-280,-323,564,672,16,'#672e3e56')
    rect(-286,-338,572,674,14,ink)
    rect(-278,-330,556,657,10,ivory)
    rect(-264,-316,528,546,4,ink)
    c.save()
    rect(-256,-308,512,529,0,gradient(0,-308,0,221,'#7b82dc','#c1b6f5','#7f7cca'))
    c.clip()
    for(let y=-268;y<=212;y+=60) {
      line(-256,y,256,y,6,'#403373a6')
      line(-256,y+30,-223,y+30,5,'#403373a6')
      line(223,y+30,256,y+30,5,'#403373a6')
    }
    // The wide snapshot names the pair. Keep the equipped hat and actual
    // stolen dish on the booking strip underneath, even for a different menu.
    if (shot) {
      c.drawImage(shot,-256,-308,512,256)
      rect(-256,-52,512,58,0,ink)
      label(data.pair,0,-21,39,474,ivory)
    }
    if (hero) {
      const pirate = /pirate/.test(data.hat), crown = /crown/.test(data.hat)
      const heroWidth = shot ? (hat ? 141 : 218) : !hat ? 490 : pirate ? 365 : 400
      const heroHeight = heroWidth * hero.naturalHeight / hero.naturalWidth
      const bottom = 233, mid = shot ? -112 : -10
      c.shadowColor='#25164780'; c.shadowBlur=10; c.shadowOffsetY=6
      image(hero,mid,bottom-heroHeight/2,heroWidth)
      if(hat){
        const width = heroWidth*(pirate ? .95 : crown ? .55 : .76)
        const x = mid + (!crown && !pirate ? .05*heroWidth : 0)
        const y = bottom-heroHeight*(pirate ? .735 : crown ? .79 : .71)
        image(hat,x,y-width*hat.naturalHeight/hat.naturalWidth/2,width,-.1)
      }
    }
    if (food && shot) {
      c.save()
      c.translate(111,108)
      c.scale(.79,.79)
      c.translate(-149,-112)
    }
    if (food) {
      image(food,149,125,188,.13)
      star(201,6,19,'#fff881');star(60,84,12,'#fffaad')
      // Three little paws wrapped around the evidence.
      c.shadowBlur=0; c.shadowOffsetY=0
      for(let i=0;i<3;i++){
        c.save()
        c.translate(155+i*34,214-i*11); c.rotate(-.48)
        rect(-25,-34,50,84,25,ink)
        rect(-19,-28,38,73,19,gradient(-8,-30,0,35,'#746c9a','#362b58','#221637'))
        c.restore()
      }
    }
    if (food && shot) c.restore()
    c.restore()
    label('“'+data.alias+'”',0,281,75,498,ink,.05)
    c.restore()

    if(logo) {
      c.save()
      c.shadowOffsetY=6; c.shadowColor='#170e4f6b'
      if(shot)image(logo,90,508,139,-.16)
      else image(logo,138,111,212,-.1)
      c.restore()
    }

    // Oversized red ink stamp, then a charge, haul, sentence and scene.
    const x=953
    c.save()
    c.translate(x,130); c.rotate(-.026)
    label('WANTED',0,9,134,563,'#4e1c37',.096)
    label('WANTED',0,0,134,563,'#e03937',.098,'#751d32')
    label('WANTED',0,-2,134,563,'#df3336',.041)
    c.restore()
    line(654,202,1246,202,5,'#a75537')
    star(651,202,14,'#a75537');star(1248,202,14,'#a75537')
    label('Grand theft',x,250,57,580,ink)
    label(data.foodName,x,319,75,600,ink,.052)

    rect(656,375,592,102,48,'#a6532c')
    rect(656,368,592,102,48,ink)
    rect(664,376,576,86,42,gradient(0,376,0,462,'#504692','#2e225a'))
    label('HAUL',776,420,46,165,ivory,.04)
    label(haul,1034,422,78,334,'#ffdc4a',.045)

    line(673,520,749,520,4,red);line(1157,520,1233,520,4,red)
    label('SENTENCED TO',x,521,42,378,red,.048)
    const words=data.sentence.trim().split(/\s+/)
    if(data.sentence.length>20 && words.length>1) {
      const half = data.sentence.length/2
      let split=1
      for(let i=2;i<words.length;i++) {
        if (Math.abs(words.slice(0,i).join(' ').length-half)<Math.abs(words.slice(0,split).join(' ').length-half)) split=i
      }
      label(words.slice(0,split).join(' '),x,580,54,590,ink)
      label(words.slice(split).join(' '),x,636,54,590,ink)
    } else label(data.sentence,x,608,58,590,ink)
    line(669,675,1235,675,3,'#a7553775')
    label(data.location.toUpperCase(),x,715,45,525,'#6c363d',.045)
    star(670,713,14,'#b13231');star(1236,713,14,'#b13231')

    // Encode in advance so tapping Share opens the native sheet within the
    // gesture, even on mobile Safari.
    const file = await new Promise(resolve => {
      if(!canvas.toBlob) return resolve(null)
      canvas.toBlob(blob => resolve(blob),'image/png')
    })
    if (file) files.set(canvas,file)
    return canvas
  }

  async function share(canvas) {
    try {
      const blob=files.get(canvas)
      const name='trash-panda-wanted.png'
      if(blob && typeof File==='function' && navigator.share) {
        const data={files:[new File([blob],name,{type:blob.type})]}
        if (!navigator.canShare || navigator.canShare(data)) {
          try {
            await navigator.share(data)
            return 'shared'
          } catch (e) {
            if(e.name==='AbortError') return 'cancel'
          }
        }
      }
      const link=document.createElement('a')
      link.download=name
      link.href=blob ? URL.createObjectURL(blob) : canvas.toDataURL('image/png')
      link.hidden=true
      document.body.appendChild(link)
      link.click()
      link.remove()
      if(blob)setTimeout(()=>URL.revokeObjectURL(link.href),30000)
      return 'downloaded'
    } catch {return 'error'}
  }

  window.Wanted={paint,share}
})()
