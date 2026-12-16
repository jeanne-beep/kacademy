// Weekly schedule: work is issued Wednesday and due the following Sunday at 11:59 PM.
// Items already past due before the start date below are left as they are.
const SCHED_START='2026-12-16';
const sundayOnOrAfter=k=>{const d=new Date(k+'T12:00');d.setDate(d.getDate()+((7-d.getDay())%7));return d.toISOString().slice(0,10)};
const issuedFor=due=>{const d=new Date(due+'T12:00');d.setDate(d.getDate()-4);return d.toISOString().slice(0,10)};
const SCHED={
  // week of Dec 16 -> Dec 20
  'q-act-read':'2026-12-20','q-econ2':'2026-12-20','q-lest1':'2026-12-20','q-med2':'2026-12-20','q-sci2':'2026-12-20','q-weld2':'2026-12-20',
  // catch-up: earlier work that was past due, spread over the first two weeks
  actreg:'2026-12-20',gothic:'2026-12-20',iv1:'2026-12-20','q-act-eng':'2026-12-20','q-med1':'2026-12-20','q-sci1':'2026-12-20','q-weld1':'2026-12-20','q-econ1':'2026-12-20',
  'q-act-math':'2026-12-27',wr1:'2026-12-27',wmed:'2026-12-27',wweld:'2026-12-27',econ2:'2026-12-27',iv2:'2026-12-27',iv3:'2026-12-27',iv4:'2026-12-27',
  // Dec 23 -> Dec 27
  lest1:'2026-12-27',
  // winter break, Dec 30 -> Jan 3
  'brk-sci':'2027-01-03','brk-weld':'2027-01-03','brk-med':'2027-01-03','brk-us':'2027-01-03',
  // Jan 6 -> Jan 10
  'brk-act':'2027-01-10','brk-econ':'2027-01-10','q-act-sci':'2027-01-10','q-act-math2':'2027-01-10','q-econ3':'2027-01-10','q-sci3':'2027-01-10','q-weld3':'2027-01-10','q-med3':'2027-01-10',
  // Jan 13 -> Jan 17
  wr2:'2027-01-17',lest2:'2027-01-17','q-act-eng2':'2027-01-17','q-us1':'2027-01-17',
  // Jan 20 -> Jan 24
  econ4:'2027-01-24',weldplan:'2027-01-24',usreport:'2027-01-24',lest3:'2027-01-24',
  // Jan 27 -> Jan 31
  lest4:'2027-01-31',
  // Queen of the Damned unit
  'q-qotd1':'2027-02-07',qotd1:'2027-02-14',qotd2:'2027-02-28',qotd3:'2027-03-07',qotd4:'2027-03-14'
};
ASG.forEach(a=>{
  if(SCHED[a.id])a.due=SCHED[a.id];
  else if(a.due>=SCHED_START)a.due=sundayOnOrAfter(a.due);
  if(a.due>=SCHED_START)a.issued=issuedFor(a.due);
});
