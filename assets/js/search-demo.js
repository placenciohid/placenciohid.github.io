/* Public SciFact excerpt. Local, deterministic BM25; no chat API or data submission. */
(function () {
  'use strict';
  var root = document.getElementById('evidence-demo');
  if (!root) return;
  var load = root.querySelector('[data-load]'), form = root.querySelector('form');
  var query = root.querySelector('input'), run = root.querySelector('[data-search]');
  var status = root.querySelector('[role="status"]'), output = root.querySelector('[data-results]');
  var examples = root.querySelector('[data-examples]'), docs, stops, frequencies, lengths, average;
  function terms(text) { return (text.toLowerCase().match(/[a-z0-9]+/g) || []).filter(function (t) { return t.length > 1 && !stops.has(t); }); }
  function prepare(data) {
    docs = data.documents; stops = new Set(data.stop_words); frequencies = new Map(); lengths = [];
    docs.forEach(function (doc) {
      doc.counts = new Map(); var words = terms(doc.title + ' ' + doc.text); lengths.push(words.length);
      words.forEach(function (t) { doc.counts.set(t, (doc.counts.get(t) || 0) + 1); });
      doc.counts.forEach(function (_,t) { frequencies.set(t,(frequencies.get(t)||0)+1); });
    });
    average = lengths.reduce(function (a,b) { return a+b; },0)/docs.length;
    data.examples.forEach(function (text) {
      var button = document.createElement('button'); button.type='button'; button.textContent=text;
      button.addEventListener('click', function () { query.value=text; search(); }); examples.appendChild(button);
    });
    query.disabled=false; run.disabled=false; examples.hidden=false; load.hidden=true;
    status.textContent=docs.length+' public abstracts loaded. Enter a query or try an example.';
    query.focus();
  }
  function search() {
    output.replaceChildren();
    var tokens = Array.from(new Set(terms(query.value)));
    if (!tokens.length) { status.textContent='Enter at least one searchable word.'; query.focus(); return; }
    var ranked = docs.map(function (doc,i) {
      var score = tokens.reduce(function (sum,t) {
        var tf=doc.counts.get(t)||0, df=frequencies.get(t)||0;
        return tf ? sum + Math.log(1+(docs.length-df+.5)/(df+.5))*tf*2.5/(tf+1.5*(.25+.75*lengths[i]/average)) : sum;
      },0);
      return {doc:doc,score:score};
    }).filter(function (r) { return r.score>0; }).sort(function (a,b) { return b.score-a.score || a.doc.id.localeCompare(b.doc.id); }).slice(0,5);
    status.textContent=ranked.length ? 'Showing '+ranked.length+' matching abstracts. Relevance does not establish that a claim is true.' : 'No matching abstracts in this demonstration excerpt. Try a different query.';
    ranked.forEach(function (result,i) {
      var article=document.createElement('article'), heading=document.createElement('h3');
      heading.textContent=(i+1)+'. '+result.doc.title;
      var meta=document.createElement('p'); meta.className='demo-result-meta';
      meta.textContent='SciFact document '+result.doc.id+' · BM25 '+result.score.toFixed(2);
      var details=document.createElement('details'), summary=document.createElement('summary'), text=document.createElement('p');
      summary.textContent='Read the source abstract'; text.textContent=result.doc.text;
      details.append(summary,text); article.append(heading,meta,details); output.appendChild(article);
    });
  }
  load.addEventListener('click',async function () {
    load.disabled=true; status.textContent='Loading the public document excerpt…';
    try {
      var response=await fetch(root.dataset.corpus); if(!response.ok) throw new Error('Download failed');
      prepare(await response.json());
    } catch (_) { status.textContent='The excerpt could not load. Please try again.'; load.disabled=false; }
  });
  form.addEventListener('submit',function (event) { event.preventDefault(); if(docs) search(); });
})();
