export type Landmark = 'library' | 'bookshop' | 'pond' | 'play' | 'garden' | 'journal' | 'progress'

export function TownLandscape() {
  return <svg className="town-landscape" viewBox="0 0 1100 470" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <pattern id="town-meadow" width="73" height="47" patternUnits="userSpaceOnUse">
        <path d="M13 29q4-8 8 0m-4-1v-5m38-10 3-3m2 28 4-2" fill="none" stroke="#78906a" opacity=".32" strokeLinecap="round" />
        <circle cx="42" cy="38" r="2" fill="#faf0c9" />
      </pattern>
      <g id="town-tree">
        <path d="M0 0q-24-29 0-65 24 36 0 65" fill="#81a278" stroke="#536e52" strokeWidth="2" />
        <path d="M0 13v-51m0 25-8-11m8 4 8-11" fill="none" stroke="#536e52" strokeWidth="2" strokeLinecap="round" />
      </g>
    </defs>
    <path fill="#eaf0dc" d="M0 0h1100v470H0z" />
    <path fill="#c4d3aa" d="M0 125Q145-25 329 91T639 68q220-111 461 25v377H0z" />
    <path fill="#d8dfb4" d="M0 220Q190 70 353 204t363-20q146-109 384 8v278H0z" />
    <path fill="url(#town-meadow)" d="M0 130h1100v340H0z" />
    <g fill="none" strokeLinecap="round">
      <path d="M-10 300Q105 246 245 278T546 247Q695 217 769 278t344 5M196 272Q161 237 141 139m217 134q137-77 52-126m132 103q31 85 7 149m94-155q78-64 72-126m51 156q54 70 95 102m50-84q45-67 62-146M224 279q-34 59-2 100" stroke="#ac9d73" strokeWidth="19" opacity=".55" />
      <path d="M-10 298Q105 244 245 276T546 245Q695 215 769 276t344 5M196 270Q161 235 141 139m217 132q137-77 52-126m132 103q31 85 7 149m94-155q78-64 72-126m51 156q54 70 95 102m50-84q45-67 62-146M224 277q-34 59-2 100" stroke="#f4e5bc" strokeWidth="16" />
    </g>
    <g><use href="#town-tree" x="45" y="182" /><use href="#town-tree" x="278" y="116" /><use href="#town-tree" x="316" y="130" /><use href="#town-tree" x="586" y="109" /><use href="#town-tree" x="837" y="135" /><use href="#town-tree" x="1041" y="231" /><use href="#town-tree" x="71" y="406" /><use href="#town-tree" x="687" y="424" /><use href="#town-tree" x="993" y="418" /></g>
    <g fill="#fff0c9" stroke="#b68166"><circle cx="338" cy="358" r="5" /><circle cx="355" cy="368" r="4" /><circle cx="649" cy="305" r="5" /><circle cx="1032" cy="341" r="5" /></g>
    <g fill="#a4ae87" stroke="#879473"><path d="M307 307q6-12 15-3l3 5h-20Zm362-99q7-13 17-4l3 6h-23Zm275 151q5-9 12-3l4 5h-18Z" /></g>
    <path d="M65 239q8-18 7 0 11-15 8 0m307 142q8-18 7 0 11-15 8 0m588-228q8-16 8 0 9-10 8 0" fill="none" stroke="#788f64" strokeWidth="2" strokeLinecap="round" />
  </svg>
}

export function TownLandmark({ id }: { id: Landmark }) {
  return <svg className="town-landmark" viewBox="0 0 148 100" aria-hidden="true" stroke="#53634c" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
    <ellipse cx="74" cy="87" rx="64" ry="9" fill="#819069" opacity=".23" stroke="none" />
    {id === 'library' && <>
      <path d="M24 43h101v43H24z" fill="#faf0cf" /><path d="M14 45 43 22h65l25 23z" fill="#74987d" />
      <path d="M44 86V43l30-25 29 25v43z" fill="#f6e4b5" /><path d="m40 46 34-32 34 32" stroke="#365c49" strokeWidth="6" />
      <path d="M62 86V65a12 12 0 0 1 24 0v21" fill="#a7c5d0" /><path d="M30 56h10v16H30zm78 0h10v16h-10z" fill="#e6b978" />
      <path d="M65 40q4-3 9 1 5-4 9-1v7q-6-2-9 1-4-3-9-1z" fill="#fffaf0" />
    </>}
    {id === 'bookshop' && <>
      <path d="M35 44h78v43H35z" fill="#f1d6b2" /><path d="M96 18h11v25H96z" fill="#ae7b6e" />
      <path d="M24 46 73 13l51 33z" fill="#c68174" /><path d="m30 40 43-24 45 25M43 35h62" fill="none" stroke="#f5baa2" />
      <path d="M62 87V57h24v30" fill="#836955" /><path d="M42 54h13v16H42zm50 0h14v16H92z" fill="#f9dc90" />
      <path d="M68 48h12m-6-6v12" stroke="#faf0c7" strokeWidth="2.5" />
    </>}
    {id === 'pond' && <>
      <path d="M9 65Q10 47 39 45t39-9q41-13 55 11t-4 32Q99 98 58 87 9 93 9 65z" fill="#a6c9d0" />
      <path d="M29 65q10 4 22 1m37-12q11 4 25 0m-51 23q13 5 27 0" fill="none" stroke="#edf4da" />
      <path d="M32 53q2-15-6-24m4 12-9-5m94 44q-5-20 2-31m0 17 8-8" fill="none" stroke="#657b58" />
      <path d="M59 57q-18-13-14-24 15 2 19 15 2-17 11-20 9 15-1 28z" fill="#eac0bb" />
    </>}
    {id === 'play' && <>
      <path d="m23 84 25-59 24 59m9 0 20-59 25 59M46 29h56" fill="none" stroke="#846547" strokeWidth="5" />
      <path d="M58 32v31m30-31v31" fill="none" /><path d="M51 63h44l-5 8H55z" fill="#e0ad71" />
      <path d="M100 25V8l25 7-25 7" fill="#d9b9d6" /><path d="M31 83h89" stroke="#c18d68" strokeWidth="3" />
      <circle cx="18" cy="59" r="6" fill="#e6ae9c" /><circle cx="129" cy="48" r="4" fill="#f4d38b" />
    </>}
    {id === 'garden' && <>
      <path d="M21 60q48-13 103 0l10 18q-62 19-120 0z" fill="#ae8060" /><path d="M30 73q42-10 90 0m-69 11 8-3m34 4 9-4" fill="none" stroke="#d8ab7e" />
      <path d="M45 65V35m32 31V25m25 43V41M45 50q-13-10-16-5 6 12 16 9m32-8q12-13 17-7-6 11-17 12m25 8q10-12 17-8-6 10-17 11" fill="#8eac77" />
      <circle cx="45" cy="32" r="10" fill="#edb298" /><path d="m67 25 4-8 6 3 6-5 6 10-6 10h-11z" fill="#e9c565" /><path d="M95 45q-6-12 7-15 15 4 6 15z" fill="#cdaed1" />
    </>}
    {(id === 'journal' || id === 'progress') && <>
      <path d="M39 83 34 35 74 20l41 16-2 47-39 8z" fill={id === 'journal' ? '#c78c88' : '#8aa18a'} />
      <path d="M22 35q25-11 51 13 25-23 53-13l-5 44q-26-6-48 8-22-14-47-7z" fill="#fbefce" /><path d="M74 51v34M35 48q15 0 29 11m-28 1q12 0 24 8m19 7q15-8 30-7" fill="none" stroke="#aa8d65" />
      {id === 'journal' ? <path d="M96 64q-20-11-12-19 5-5 12 4 8-9 13-3 6 8-13 18z" fill="#dba49f" /> : <path d="m96 43 3 6 7 1-5 5 1 7-6-3-7 3 1-7-5-5 7-1z" fill="#edce82" />}
    </>}
    {(id === 'library' || id === 'bookshop') && <>
      <path d="M30 64h10m74-7v13m-19-8h10M19 75h15m79 2h14" fill="none" opacity=".65" />
      <path d="m15 77 3 10h12l3-10Zm104 1 3 9h11l3-9z" fill="#c7896b" />
      <path d="M23 77v-9m0 5-6-4m6 3 6-5m98 11v-9m0 6 7-5" fill="none" stroke="#688856" />
      <path d="M65 57h18v7H65z" fill={id === 'library' ? '#805e4b' : '#66815e'} />
      <path d={id === 'library' ? 'M69 60h10' : 'm70 61 3-2 3 2 3-2'} stroke="#f9ebc3" strokeWidth="1.25" fill="none" />
    </>}
    {id === 'pond' && <path d="M19 55q6-7 14-2l2 5H18Zm88 22q7-8 14-1l2 4h-17Z" fill="#d4c8a6" />}
    {id === 'play' && <path d="M14 84v-8m0 3-5-4m123 10v-9m0 5 6-5" fill="none" stroke="#778e60" />}
    {id === 'garden' && <path d="M126 60V41m-7 0h15v10h-15zm3 5h8" fill="#eed1a2" />}
    {id === 'journal' && <path d="m43 30-11-16 4-3 13 16m63 46 4 12 4-4 5 1-4-11" fill="#ddaa86" />}
    {id === 'progress' && <path d="m39 32-4-13 7-2 4 13m69 50 9 6 8-7-9-5z" fill="#a4b481" />}
  </svg>
}
