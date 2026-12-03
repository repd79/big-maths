const BMDecember = (() => {
  const title = 'Christmas Evaluation';
  const id = 'december-evaluation';
  const questionCount = 17;
  const colours = ['Red', 'Blue', 'Green', 'Purple'];
  const places = ['First', 'Second', 'Third', 'Last'];
  const lineups = [
    {type:'animal',items:['Cat','Dog','Rabbit']},
    {type:'toy',items:['Robot','Rocket','Teddy bear','Kite']}
  ];
  const heightPairs = [
    {taller:'Tree', shorter:'Flower'},
    {taller:'Blue bottle', shorter:'Orange bottle'},
    {taller:'Horse', shorter:'Cow'},
    {taller:'Lighthouse', shorter:'House'}
  ];
  const coinLabel = cents => cents >= 100 ? '€' + cents / 100 : cents + 'c';
  const priceLabel = cents => cents >= 100 ? '€' + (cents / 100).toFixed(2) : coinLabel(cents);
  const sumCoins = coins => coins.reduce((sum, coin) => sum + Number(coin.split(':')[0]), 0);

  function build(random = Math.random) {
    const between = (min, max) => min + Math.floor(random() * (max - min + 1));
    const pick = values => values[between(0, values.length - 1)];
    const shuffle = values => {
      const result = [...values];
      for (let i = result.length - 1; i > 0; i--) {
        const j = between(0, i);
        [result[i], result[j]] = [result[j], result[i]];
      }
      return result;
    };
    const q = (skill, prompt, answer, extra) => ({t:'gq', evaluation:true, skill, q:prompt, a:String(answer), ...extra});
    const choice = (skill, prompt, answer, choices, extra) => q(skill,prompt,answer,{choices:choices.map(String),single:true,...extra});

    const a = between(11,17), b = between(2,20-a);
    const top = between(12,20), take = between(2,9);
    const lower = between(3,14), upper = lower + between(2,5);
    const larger = between(13,20), smaller = between(10,larger-1);
    const pair = between(1,6);
    const race = (position, raceKind, reverse = false) => {
      const racers = shuffle(colours);
      const colour = racers[position];
      const prompt = reverse
        ? 'The runner in the '+colour.toLowerCase()+' shirt is in which place?'
        : (raceKind==='car'?'Which car is ':'Who is ')+places[position].toLowerCase()+'?';
      return choice('ordinal',prompt,reverse?places[position]:colour,reverse?places:shuffle(colours),
        {racers, lanes:shuffle(racers), raceKind, optionStyle:reverse?null:'racer'});
    };
    const hands = shuffle(['Hand A','Hand B']), handSide = between(0,1);
    const [findGroup,describeGroup] = shuffle(lineups);
    const findRow = shuffle(findGroup.items).slice(0,3), findSide = between(0,1);
    const relationRow = shuffle(describeGroup.items).slice(0,3);
    const [subject, reference] = shuffle(relationRow);
    const subjectSide = relationRow.indexOf(subject)<relationRow.indexOf(reference)?'Left':'Right';
    const heightPair = pick(heightPairs), shorter = between(0,1);
    const objects = shuffle([heightPair.taller,heightPair.shorter]);
    const size = between(3,9);
    const order = shuffle([between(1,6),between(7,12),between(13,20)]);
    const sorted = [...order].sort((x,y)=>x-y);
    if(order.every((n,i)=>n===sorted[i]))order.push(order.shift());

    const payOptions = [
      {price:7, coins:[1,2,2,5,10,20], example:[5,2], item:'sticker'},
      {price:12, coins:[2,2,5,5,10,20], example:[10,2], item:'apple'},
      {price:25, coins:[2,5,5,10,20,50], example:[20,5], item:'pencil'},
      {price:105, coins:[2,5,10,20,100,200], example:[100,5], item:'notebook'},
      {price:17, coins:[2,5,5,10,20,50], example:[10,5,2], item:'cupcake'},
      {price:32, coins:[2,5,10,20,20,50], example:[20,10,2], item:'paintbrush'}
    ];
    const purchase = pick(payOptions);
    const bought = between(11,18);
    const changeItem = pick(payOptions).item;
    const coinSelection = (target, values) => ({
      coinTarget:target,
      choices:shuffle(values.map((value,i)=>value+':'+i)),
      optionStyle:'coin'
    });
    const payment = q('pay','Tap the euro coins you need to pay exactly.',
      purchase.example.map(coinLabel).join(' + '), {
        ...coinSelection(purchase.price,purchase.coins),
        coinPrice:purchase.price,
        purchase:purchase.item
      });
    const change = 20-bought;

    return [
      q('addition',a+' + '+b+' =',a+b,{say:a+' plus '+b}),
      q('between','Write a number between '+lower+' and '+upper+'.',
        lower+1,{acceptRange:[lower,upper],
          answerText:upper-lower===2?String(lower+1):'Any whole number from '+(lower+1)+' to '+(upper-1)}),
      choice('greater','Which number is bigger?',larger,shuffle([smaller,larger])),
      race(0,'car'),
      q('bond-seven',pair+' + ? = 7',7-pair,{equationParts:[String(pair),'+',null,'=','7'],say:pair+' plus what equals seven?'}),
      q('subtraction',top+' − '+take+' =',top-take,{say:top+' minus '+take}),
      choice('left-right','Which hand is on the '+(handSide===0?'left':'right')+'?',hands[handSide],['Hand A','Hand B'],{positionScene:hands,sceneKind:'hands'}),
      choice('left-right','Which '+findGroup.type+' is just to the '+(findSide===0?'left':'right')+' of the '+findRow[1].toLowerCase()+'?',
        findRow[findSide*2],shuffle(findRow),{positionScene:findRow}),
      choice('left-right','Is the '+subject.toLowerCase()+' to the left or to the right of the '+reference.toLowerCase()+'?',
        subjectSide,['Left','Right'],{positionScene:relationRow}),
      choice('height','Which is '+(shorter?'shorter':'taller')+'?',shorter?heightPair.shorter:heightPair.taller,
        shuffle(objects),{positionScene:objects,heights:objects.map(name=>name===heightPair.taller?100:heightPair.taller==='Horse'?76:51),sceneKind:'height'}),
      q('measurement','How long is this pencil in centimetres?',size,{ruler:size}),
      q('ordering','Order these numbers: '+order.join(', '),sorted.join(' → '),{
        instruction:'Tap the numbers from smallest to largest.',
        say:'Tap the numbers from smallest to largest.',
        order:order.map(String),parts:sorted.map(n=>({a:String(n)}))
      }),
      race(2,'runner'),
      race(1,'runner',true),
      race(3,'runner'),
      payment,
      q('change','The '+changeItem+' costs '+bought+' cents. You pay with a twenty-cent coin. How much change do you get? Tap the coins you should get back.',change,
        {...coinSelection(change,[1,2,2,5,10,20]),purchase:changeItem,coinPrice:bought,paid:20,answerText:coinLabel(change)})
    ];
  }
  return {id,title,questionCount,build,coinLabel,priceLabel,sumCoins};
})();
if(typeof module!=='undefined')module.exports=BMDecember;
