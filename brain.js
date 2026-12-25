// Nokhodi's real learner: it averages the examples of each group and picks the nearest average.
// red: 1 for red fruit, 0 otherwise. round: 1 for apple-like shape, 0 for lemon-like shape.
function see(f){return{red:f.color==='red'?1:0,round:f.round}}
function learn(list){var m={};['apple','lemon'].forEach(function(k){var a=list.filter(function(f){return f.kind===k}).map(see);if(a.length)m[k]={red:a.reduce(function(s,x){return s+x.red},0)/a.length,round:a.reduce(function(s,x){return s+x.round},0)/a.length}});return m}
function guess(m,f){var x=see(f);function d(k){return Math.pow(m[k].red-x.red,2)+Math.pow(m[k].round-x.round,2)}return d('apple')<d('lemon')?'apple':'lemon'}
function A(c,r){return{kind:'apple',color:c,round:r}}function L(c,r){return{kind:'lemon',color:c,round:r}}
var TEACH1=[A('red',.9),L('yellow',.1),L('yellow',.15),A('red',.85),A('red',.95),L('yellow',.05)];
var EXAM1=[A('red',.88),L('yellow',.12),A('yellow',.9)];
var TEACH2=[A('yellow',.85),L('green',.1),A('green',.9),L('yellow',.12)];
var EXAM2=[A('yellow',.92),L('green',.08),A('green',.87)];
