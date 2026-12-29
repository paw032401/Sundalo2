(() => {
  const $ = (id) => document.getElementById(id);
  const screens = ["menu-screen","select-screen","game-screen","help-screen"];
  const show = (id) => screens.forEach(s => $(s).classList.toggle("hidden", s !== id));
  const heroes = [
    {id:"kapitan",name:"KAPITAN",role:"FIELD COMMANDER",desc:"A steady all-rounder with balanced speed and firepower.",color:0x68765d,speed:220,health:100,fire:260},
    {id:"agila",name:"AGILA",role:"RECON SPECIALIST",desc:"Fast movement and quick recovery make this operative hard to pin down.",color:0x687f91,speed:270,health:85,fire:220},
    {id:"matikas",name:"MATIKAS",role:"HEAVY SUPPORT",desc:"A durable frontline operative with a slower pace and powerful shots.",color:0x89714f,speed:190,health:125,fire:330},
    {id:"diwa",name:"DIWA",role:"TACTICAL ENGINEER",desc:"A resourceful operative with balanced mobility and extra field supplies.",color:0x796c8c,speed:230,health:95,fire:245}
  ];
  let selectedHero = heroes[0], selectedMode = "campaign", mission = 1, game = null, activeScene = null;
  let totalCoins = 0, totalScore = 0;

  function renderHeroes(){
    $("character-grid").innerHTML = heroes.map((h,i)=>`<article class="character-card ${h.id===selectedHero.id?"selected":""}" data-hero="${h.id}">
      <div class="char-art"><div class="char-silhouette" style="filter:drop-shadow(0 8px 12px #0008);background:linear-gradient(90deg,#26332f,${"#"+h.color.toString(16).padStart(6,"0")},#26332f)"></div></div>
      <div class="char-role">${h.role}</div><h3>${h.name}</h3><p>${h.desc}</p></article>`).join("");
    document.querySelectorAll(".character-card").forEach(card=>card.addEventListener("click",()=>{
      selectedHero=heroes.find(h=>h.id===card.dataset.hero);renderHeroes();
    }));
  }
  function startSelect(mode){selectedMode=mode;renderHeroes();show("select-screen");}
  $("campaign-btn").onclick=()=>startSelect("campaign");
  $("survival-btn").onclick=()=>startSelect("survival");
  $("how-btn").onclick=()=>show("help-screen");
  $("help-back").onclick=()=>show("menu-screen");
  $("back-menu").onclick=()=>show("menu-screen");
  $("deploy-btn").onclick=()=>launchGame();
  $("overlay-menu").onclick=()=>{if(game){game.destroy(true);game=null;}$("game-overlay").classList.add("hidden");show("menu-screen");};
  $("overlay-next").onclick=()=>{mission++;launchGame();};
  $("pause-btn").onclick=()=>{if(activeScene){activeScene.scene.isPaused()?activeScene.scene.resume():activeScene.scene.pause();$("pause-btn").textContent=activeScene.scene.isPaused()?"▶ RESUME":"Ⅱ PAUSE";}};
  function updateHUD(){
    if(!activeScene)return;
    $("hud-name").textContent=selectedHero.name;
    $("mission-name").textContent=selectedMode==="survival"?"ENDLESS DEFENSE":(["MANILA OUTSKIRTS","BAYANIHAN DISTRICT","LAST CHECKPOINT"][(mission-1)%3]);
    $("mode-label").textContent=selectedMode.toUpperCase()+" · "+(selectedMode==="campaign"?"MISSION "+String(mission).padStart(2,"0"):"WAVE "+activeScene.wave);
    $("score").textContent=String(totalScore).padStart(6,"0");
    $("coins").textContent=totalCoins;
    $("health-fill").style.width=Math.max(0,activeScene.health/selectedHero.health*100)+"%";
  }
  function launchGame(){
    show("game-screen");$("game-overlay").classList.add("hidden");$("pause-btn").textContent="Ⅱ PAUSE";
    if(game){game.destroy(true);game=null;}
    const config={type:Phaser.AUTO,parent:"game-container",width:960,height:540,backgroundColor:"#18272d",physics:{default:"arcade",arcade:{gravity:{y:900},debug:false}},scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},scene:{create,update}};
    game=new Phaser.Game(config);
    function create(){
      const s=this;activeScene=s;s.worldWidth=selectedMode==="survival"?5000:2500+(mission-1)*450;s.health=selectedHero.health;s.wave=1;s.lastShot=0;s.lastGrenade=0;s.enemyTimer=0;s.kills=0;s.goal=selectedMode==="survival"?999:8+mission*2;s.finished=false;s.facing=1;s.keys=s.input.keyboard.addKeys("A,D,W,J,K,LEFT,RIGHT,UP,SPACE,ESC");
      s.physics.world.setBounds(0,0,s.worldWidth,540);
      s.cameras.main.setBounds(0,0,s.worldWidth,540);
      // Procedural layered environment: original artwork drawn with Phaser primitives.
      const sky=s.add.graphics();sky.fillGradientStyle(0x243a43,0x243a43,0x40545a,0x24343a,1);sky.fillRect(0,0,s.worldWidth,540);
      for(let i=0;i<30;i++){let x=i*190;let h=130+(i*73%180);sky.fillStyle(i%2?0x2a4147:0x30484e,1);sky.fillRect(x,350-h,130,h);sky.fillStyle(0xd3a56a,0.24);for(let y=370-h;y<340;y+=32)for(let xx=x+16;xx<x+120;xx+=30)sky.fillRect(xx,y,12,17);}
      for(let i=0;i<18;i++){let x=i*310;s.add.rectangle(x+100,320,180,150,0x31464a).setAlpha(.35);}
      s.add.rectangle(s.worldWidth/2,500,s.worldWidth,80,0x263336);
      s.add.rectangle(s.worldWidth/2,540,s.worldWidth,10,0x68746c);
      // road markings
      for(let x=0;x<s.worldWidth;x+=180)s.add.rectangle(x+80,518,70,4,0xd7bd80).setAlpha(.55);
      // distant palms
      for(let x=120;x<s.worldWidth;x+=430){let trunk=s.add.rectangle(x,405,12,150,0x594b39);let leaves=s.add.graphics();leaves.fillStyle(0x314d3e,1);for(let a=0;a<5;a++)leaves.fillEllipse(x+Math.cos(a*1.25)*42,330+Math.sin(a*1.25)*16,85,18);}
      s.platforms=s.physics.add.staticGroup();
      for(let x=400;x<s.worldWidth-100;x+=620){let p=s.add.rectangle(x,420,150,18,0x59665e);s.physics.add.existing(p,true);s.platforms.add(p);}
      s.player=s.add.rectangle(100,420,34,72,0x68765d);s.physics.add.existing(s.player);s.player.body.setCollideWorldBounds(true);s.player.body.setMaxVelocity(400,900);
      s.playerVisual=s.add.graphics();s.physics.add.collider(s.player,s.platforms);
      s.enemies=s.physics.add.group();s.bullets=s.physics.add.group({allowGravity:false});s.enemyBullets=s.physics.add.group({allowGravity:false});s.pickups=s.physics.add.group({allowGravity:false});s.grenades=s.physics.add.group();
      s.physics.add.collider(s.enemies,s.platforms);
      s.physics.add.overlap(s.bullets,s.enemies,(b,e)=>{if(!b.active||!e.active)return;b.destroy();e.hp-=1;if(e.hp<=0){e.destroy();s.kills++;totalScore+=100;updateHUD();if(Math.random()<.55)spawnCoin(e.x,e.y);if(selectedMode==="campaign"&&s.kills>=s.goal)completeMission();}},null,s);
      s.physics.add.overlap(s.player,s.enemies,()=>damage(12),null,s);
      s.physics.add.overlap(s.player,s.enemyBullets,(p,b)=>{b.destroy();damage(8);},null,s);
      s.physics.add.overlap(s.player,s.pickups,(p,c)=>{c.destroy();totalCoins++;totalScore+=25;updateHUD();},null,s);
      s.physics.add.overlap(s.grenades,s.enemies,(g,e)=>{if(g.active){g.destroy();e.hp-=3;if(e.hp<=0){e.destroy();s.kills++;totalScore+=100;updateHUD();}}},null,s);
      s.cameras.main.startFollow(s.player,true,.08,.08);
      s.input.keyboard.on("keydown-ESC",()=>{s.scene.pause();$("pause-btn").textContent="▶ RESUME";});
      spawnEnemies(5+mission*2);for(let i=0;i<7;i++)spawnCoin(280+i*210,390);
      updateHUD();
      function spawnCoin(x,y){let c=s.add.circle(x,y,9,0xf1c46a);s.physics.add.existing(c);c.body.setAllowGravity(false);s.pickups.add(c);}
      function spawnEnemies(n){for(let i=0;i<n;i++){let x=380+i*230;makeEnemy(x,420);}}
      function makeEnemy(x,y){let e=s.add.rectangle(x,y,36,62,0x8a5143);s.physics.add.existing(e);e.body.setCollideWorldBounds(true);e.body.setSize(34,60);e.hp=2;e.lastFire=0;e.setDepth(3);s.enemies.add(e);return e;}
      function damage(amount){if(s.invuln||s.finished)return;s.health-=amount;s.invuln=true;s.time.delayedCall(650,()=>s.invuln=false);s.player.setTint(0xff7777);s.time.delayedCall(160,()=>s.player.clearTint());updateHUD();if(s.health<=0)endGame(false);}
      function shoot(){let now=s.time.now;if(now-s.lastShot<selectedHero.fire)return;s.lastShot=now;let b=s.add.rectangle(s.player.x+s.facing*28,s.player.y-4,19,5,0xffd27a);s.physics.add.existing(b);b.body.setAllowGravity(false);b.body.setVelocityX(s.facing*680);s.bullets.add(b);s.time.delayedCall(1500,()=>b.destroy());}
      function grenade(){let now=s.time.now;if(now-s.lastGrenade<1800)return;s.lastGrenade=now;let g=s.add.circle(s.player.x+s.facing*22,s.player.y-10,8,0x596b48);s.physics.add.existing(g);g.body.setVelocity(s.facing*270,-340);g.body.setBounce(.45);s.grenades.add(g);s.time.delayedCall(950,()=>{if(g.active){let blast=s.add.circle(g.x,g.y,75,0xf19a4b,.35);s.physics.add.overlap(blast,s.enemies,(a,e)=>{e.hp-=3;if(e.hp<=0){e.destroy();s.kills++;totalScore+=100;updateHUD();}},null,s);s.time.delayedCall(180,()=>blast.destroy());g.destroy();}});}
      function completeMission(){if(s.finished)return;s.finished=true;totalScore+=500;showOverlay("MISSION COMPLETE","Area secured. Your operative has reached the extraction objective.","NEXT MISSION ▶",true);updateHUD();}
      function endGame(win){if(s.finished)return;s.finished=true;showOverlay(win?"MISSION COMPLETE":"OPERATIVE DOWN",win?"You survived the operation.":"Your field operation has ended. Regroup and try again.","TRY AGAIN ▶",false);}
      function showOverlay(title,txt,button,next){$("overlay-title").textContent=title;$("overlay-text").textContent=txt;$("overlay-eyebrow").textContent=selectedMode==="survival"?"SURVIVAL REPORT":"MISSION REPORT";$("overlay-next").textContent=button;$("overlay-next").onclick=()=>{if(next){mission++;launchGame();}else launchGame();};$("game-overlay").classList.remove("hidden");}
      s._shoot=shoot;s._grenade=grenade;s._damage=damage;s._spawnEnemy=makeEnemy;s._spawnCoin=spawnCoin;
    }
    function update(time,delta){
      const s=this;if(!s.player||s.finished)return;
      const left=s.keys.A.isDown||s.keys.LEFT.isDown||touch.left,right=s.keys.D.isDown||s.keys.RIGHT.isDown||touch.right,jump=s.keys.W.isDown||s.keys.UP.isDown||s.keys.SPACE.isDown||touch.jump;
      if(left){s.player.setVelocityX(-selectedHero.speed);s.facing=-1;}else if(right){s.player.setVelocityX(selectedHero.speed);s.facing=1;}else s.player.setVelocityX(0);
      if(jump&&s.player.body.blocked.down&&!s.jumpLock){s.player.setVelocityY(-440);s.jumpLock=true;}if(!jump)s.jumpLock=false;
      if(s.keys.J.isDown||touch.shoot)s._shoot();if(s.keys.K.isDown||touch.grenade){if(!s.grenadeLock){s._grenade();s.grenadeLock=true;}}else s.grenadeLock=false;
      s.playerVisual.clear();let x=s.player.x,y=s.player.y;
      // Hero silhouette and field gear
      s.playerVisual.fillStyle(selectedHero.color,1);s.playerVisual.fillRoundedRect(x-16,y-28,32,48,7);
      s.playerVisual.fillStyle(0xb9825f,1);s.playerVisual.fillCircle(x,y-43,12);
      s.playerVisual.fillStyle(0x28363a,1);s.playerVisual.fillRoundedRect(x-13,y-54,26,9,4);
      s.playerVisual.fillStyle(0x27312e,1);s.playerVisual.fillRect(x-12,y+17,10,19);s.playerVisual.fillRect(x+3,y+17,10,19);
      s.playerVisual.fillStyle(0x1a2226,1);s.playerVisual.fillRect(x+s.facing*5,y-7,s.facing*28,6);
      s.playerVisual.fillStyle(0xe1b66d,1);s.playerVisual.fillRect(x-5,y-12,10,4);
      s.enemies.children.iterate(e=>{if(!e||!e.active)return;let dir=Math.sign(s.player.x-e.x);e.body.setVelocityX(dir*48);if(Math.abs(s.player.x-e.x)<520&&time-e.lastFire>1700){e.lastFire=time;let b=s.add.circle(e.x+dir*18,e.y-8,5,0xff865f);s.physics.add.existing(b);b.body.setAllowGravity(false);b.body.setVelocityX(dir*260);s.enemyBullets.add(b);s.time.delayedCall(2500,()=>b.destroy());}});
      if(selectedMode==="survival"){s.enemyTimer+=delta;if(s.enemyTimer>Math.max(850,2600-s.wave*120)){s.enemyTimer=0;s._spawnEnemy(Math.max(s.player.x+430,s.cameras.main.scrollX+900),420);if(s.kills>0&&s.kills%8===0)s.wave++;updateHUD();}}
      if(selectedMode==="campaign"&&s.player.x>s.worldWidth-180&&s.kills>=s.goal)completeMission();
      if(s.player.y>600)s._damage(100);
      updateHUD();
    }
  }
  const touch={left:false,right:false,jump:false,shoot:false,grenade:false};
  document.querySelectorAll("[data-key]").forEach(btn=>{
    const k=btn.dataset.key;const down=e=>{e.preventDefault();touch[k]=true;};const up=e=>{e.preventDefault();touch[k]=false;};
    btn.addEventListener("pointerdown",down);btn.addEventListener("pointerup",up);btn.addEventListener("pointerleave",up);btn.addEventListener("pointercancel",up);
  });
  show("menu-screen");
})();