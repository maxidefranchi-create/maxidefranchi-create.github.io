/* Voz 4: gramática en voz alta, vocabulario con repaso, el curso de 24 clases,
   el chequeo de nivel y más correcciones automáticas para las charlas. */
(function (G) {
  "use strict";

  /* ================= GRAMÁTICA EN VOZ ALTA ================= */
  /* cue: la consigna; base: la frase a transformar (puede ir vacía); ans: respuestas válidas;
     key: lo que tiene que aparecer sí o sí (en minúscula, sin contracciones); no: lo que no puede aparecer. */
  const D = (cue, base, ans, key, no) => ({ cue, base, ans: Array.isArray(ans) ? ans : [ans], key, no: no || "" });
  const GRAM = [
    { id: "pres3", title: "Presente con he, she, it", sub: "La -s que siempre se olvida", level: "A2",
      rule: "Con he, she e it, el verbo en presente lleva -s: work → works, go → goes, have → has, watch → watches. En preguntas y negativas la -s se pasa a does: Does she work? She doesn't work.",
      ex: ["She works in an office.", "He doesn't like coffee.", "Does it cost a lot?"],
      items: [
        D("Decilo con «she»", "I work in an office.", "She works in an office.", "works"),
        D("Decilo con «he»", "I live near the station.", "He lives near the station.", "lives"),
        D("Decilo con «she»", "I have two brothers.", "She has two brothers.", "has two"),
        D("Decilo con «he»", "I go to the gym on Mondays.", "He goes to the gym on Mondays.", "goes"),
        D("Decilo con «my boss»", "I watch the news every morning.", "My boss watches the news every morning.", "watches"),
        D("Pasalo a negativo", "She likes coffee.", ["She doesn't like coffee.", "She does not like coffee."], "does not like"),
        D("Hacé la pregunta", "He speaks English.", "Does he speak English?", "does he speak"),
        D("Decilo con «it»", "These apps cost a lot.", "It costs a lot.", "costs")
      ] },
    { id: "past", title: "Pasado simple", sub: "Verbos irregulares, did y didn't", level: "A2",
      rule: "Los verbos irregulares cambian en pasado: go → went, see → saw, buy → bought, take → took. En preguntas y negativas vuelve la forma base con did: Did you go? I didn't go.",
      ex: ["I went to the office.", "Did you see the game?", "We didn't buy anything."],
      items: [
        D("Pasalo a pasado", "I go to the office.", "I went to the office.", "went"),
        D("Pasalo a pasado", "We see a great movie.", "We saw a great movie.", "saw"),
        D("Pasalo a pasado", "She buys a new phone.", "She bought a new phone.", "bought"),
        D("Pasalo a pasado", "They take a taxi.", "They took a taxi.", "took"),
        D("Pasalo a pasado", "I meet my friends.", "I met my friends.", "met"),
        D("Pasalo a pasado", "He tells me the truth.", "He told me the truth.", "told"),
        D("Pasalo a negativo", "I went to the party.", ["I didn't go to the party.", "I did not go to the party."], "did not go", "did not went"),
        D("Hacé la pregunta", "You had a good weekend.", "Did you have a good weekend?", "did you have", "did you had")
      ] },
    { id: "questions", title: "Hacer preguntas", sub: "Do, does, did y el orden de las palabras", level: "A2",
      rule: "La pregunta en inglés necesita un auxiliar antes del sujeto: do, does, did, is, are, can. Con where, what, when o how, el auxiliar va justo después: Where does she live? What time does it start?",
      ex: ["Where does she live?", "What did he do?", "Can you help me?"],
      items: [
        D("Preguntá dónde vive", "She lives in London.", "Where does she live?", "where does she live"),
        D("Preguntá a qué hora empieza", "The meeting starts at nine.", "What time does the meeting start?", "what time does the meeting start"),
        D("Preguntá qué hizo ayer", "He worked on the report yesterday.", "What did he do yesterday?", "what did he do"),
        D("Preguntá cuánto cuesta", "The ticket costs twenty dollars.", ["How much does the ticket cost?", "How much is the ticket?"], "how much (does the ticket cost|is the ticket)"),
        D("Preguntá si puede venir", "She can come tomorrow.", "Can she come tomorrow?", "can she come"),
        D("Preguntá dónde trabajan", "They work for a bank.", "Where do they work?", "where do they work"),
        D("Preguntá por qué se fue", "He left early.", "Why did he leave early?", "why did he leave"),
        D("Preguntá si está cansada", "She is tired.", "Is she tired?", "is she tired")
      ] },
    { id: "there", title: "There is, there are", sub: "Decir qué hay y qué no", level: "A2",
      rule: "Para decir que algo existe: there is (singular) y there are (plural). En pasado: there was, there were. En preguntas: Is there…? Are there…? Con some en afirmativas y any en preguntas y negativas.",
      ex: ["There's a bank on the corner.", "Are there any free seats?", "There were a lot of people."],
      items: [
        D("Decí que hay un banco en la esquina", "", ["There's a bank on the corner.", "There is a bank on the corner."], "there is a bank"),
        D("Decí que hay dos restaurantes cerca", "", ["There are two restaurants nearby.", "There are two restaurants near here."], "there are two restaurants"),
        D("Preguntá si hay wifi", "", ["Is there Wi-Fi?", "Is there any Wi-Fi?", "Is there wifi here?"], "is there"),
        D("Decí que no hay leche", "", ["There isn't any milk.", "There's no milk.", "There is no milk."], "there is (not any|no) milk"),
        D("Preguntá si hay sillas libres", "", ["Are there any free chairs?", "Are there any chairs available?"], "are there any"),
        D("Decí que había mucha gente", "", ["There were a lot of people.", "There were lots of people.", "There were many people."], "there were"),
        D("Decí que hay demasiado tráfico", "", ["There's too much traffic.", "There is too much traffic."], "there is too much traffic"),
        D("Decí que hay algunos problemas", "", ["There are some problems.", "There are a few problems."], "there are (some|a few) problems")
      ] },
    { id: "modals", title: "Pedir, aconsejar y deber", sub: "Can, could, should y have to", level: "A2+",
      rule: "Should para aconsejar, can y could para poder o pedir algo, have to para obligaciones. Después de estos verbos va el verbo sin to (salvo have to): You should rest, no «You should to rest».",
      ex: ["You should rest.", "Could you help me?", "I have to work on Saturday."],
      items: [
        D("Aconsejale descansar", "I'm really tired.", ["You should rest.", "You should get some rest.", "You should take a break."], "should (rest|get some rest|take a break)", "should to"),
        D("Pedí permiso para abrir la ventana", "", ["Can I open the window?", "Could I open the window?", "May I open the window?"], "(can|could|may) i open the window"),
        D("Pedí con amabilidad que te ayude", "", ["Could you help me, please?", "Could you help me?", "Can you help me, please?"], "(could|can) you help me"),
        D("Decí que tenés que trabajar el sábado", "", ["I have to work on Saturday.", "I have to work this Saturday."], "have to work"),
        D("Decí que no hace falta que venga", "", ["You don't have to come.", "You do not have to come."], "do not have to come"),
        D("Decí que sabés nadar", "", ["I can swim.", "I know how to swim."], "(can swim|know how to swim)"),
        D("Aconsejale no gastar tanto", "", ["You shouldn't spend so much money.", "You shouldn't spend so much.", "You should not spend so much."], "should not spend"),
        D("Decí que podrías ayudarla mañana", "", ["I could help her tomorrow.", "I can help her tomorrow."], "(could|can) help her", "could to|can to")
      ] },
    { id: "future", title: "Hablar del futuro", sub: "Going to, will y el presente continuo", level: "A2+",
      rule: "Planes ya decididos: going to. Decisiones en el momento, promesas y predicciones: will. Citas con día y hora: presente continuo, como I'm meeting Ana tomorrow.",
      ex: ["I'm going to visit my brother.", "I'll help you.", "I'm meeting Ana tomorrow."],
      items: [
        D("Contá tu plan: visitar a tu hermano el sábado", "", ["I'm going to visit my brother on Saturday.", "I am going to visit my brother on Saturday."], "going to visit"),
        D("Ofrecé ayuda en el momento", "This bag is really heavy.", ["I'll help you.", "I will help you.", "I'll carry it for you.", "I will carry it."], "will (help|carry)"),
        D("Decí que mañana va a llover", "", ["It's going to rain tomorrow.", "It will rain tomorrow."], "(going to|will) rain"),
        D("Prometé que lo vas a llamar", "", ["I'll call you tomorrow.", "I will call you tomorrow.", "I'll call you later."], "will call"),
        D("Contá que vas a renunciar (ya lo decidiste)", "", ["I'm going to quit my job.", "I am going to quit my job."], "going to quit"),
        D("Contá que mañana te juntás con Ana", "", ["I'm meeting Ana tomorrow.", "I am meeting Ana tomorrow.", "I'm going to meet Ana tomorrow."], "(meeting|going to meet) ana"),
        D("Preguntá qué va a hacer el fin de semana", "", ["What are you going to do this weekend?", "What are you doing this weekend?"], "what are you (going to do|doing)"),
        D("Pasalo a negativo", "I will be late.", ["I won't be late.", "I will not be late."], "will not be")
      ] },
    { id: "compar", title: "Comparar", sub: "Bigger, more expensive, the best", level: "A2+",
      rule: "Palabras cortas: -er y the -est (cheap, cheaper, the cheapest). Largas: more y the most (more expensive). Irregulares: good, better, the best; bad, worse, the worst. Para comparar se usa than.",
      ex: ["Buenos Aires is bigger than Montevideo.", "This is the best option.", "It isn't as expensive as I thought."],
      items: [
        D("Compará con «big»", "Buenos Aires / Montevideo", "Buenos Aires is bigger than Montevideo.", "bigger than", "more big"),
        D("Compará con «expensive»", "taxis / buses", "Taxis are more expensive than buses.", "more expensive than"),
        D("Compará con «good»", "this plan / the old plan", "This plan is better than the old plan.", "better than", "more good|more better"),
        D("Decí que este tren es el más rápido", "", "This train is the fastest.", "the fastest", "most fast"),
        D("Decí que ayer fue el peor día del año", "", "Yesterday was the worst day of the year.", "the worst"),
        D("Compará con «easy»", "English / Chinese", "English is easier than Chinese.", "easier than", "more easy"),
        D("Decí que este libro es el más interesante", "", "This book is the most interesting.", "the most interesting"),
        D("Decí que no es tan caro como pensabas", "", ["It isn't as expensive as I thought.", "It's not as expensive as I thought."], "as expensive as")
      ] },
    { id: "perfect", title: "Presente perfecto", sub: "Experiencias, ever, never, already y yet", level: "B1",
      rule: "Para experiencias de la vida o cosas que siguen hasta hoy: have o has + participio. I've been to Brazil. Have you ever eaten sushi? Si decís cuándo pasó (yesterday, in 2019), va el pasado simple.",
      ex: ["I've never been to Japan.", "Have you ever eaten sushi?", "I haven't called him yet."],
      items: [
        D("Decí que nunca fuiste a Japón", "", ["I've never been to Japan.", "I have never been to Japan."], "have never been"),
        D("Preguntá si alguna vez comió sushi", "", "Have you ever eaten sushi?", "have you ever (eaten|tried)"),
        D("Decí que ya terminaste el informe", "", ["I've already finished the report.", "I have finished the report already."], "have (already )?finished"),
        D("Decí que todavía no llamaste al cliente", "", ["I haven't called the client yet.", "I have not called the client yet."], "have not called"),
        D("Decí que vivís acá hace cinco años", "", ["I've lived here for five years.", "I have been living here for five years."], "have (lived|been living) here for", "since five"),
        D("Decí que perdiste las llaves (y no aparecen)", "", ["I've lost my keys.", "I have lost my keys."], "have lost"),
        D("Preguntá hace cuánto trabaja ahí", "", ["How long have you worked there?", "How long have you been working there?"], "how long have you (worked|been working)"),
        D("Decí que ella estuvo tres veces en Londres", "", ["She's been to London three times.", "She has been to London three times."], "has been to london")
      ] },
    { id: "ing", title: "-ing o to", sub: "I enjoy reading, I want to learn", level: "B1",
      rule: "Después de enjoy, mind, finish, avoid y suggest va -ing (I enjoy reading). Después de want, need, decide, hope y plan va to + verbo (I want to travel). Después de una preposición, siempre -ing: I'm good at cooking.",
      ex: ["I enjoy traveling.", "I decided to move.", "I'm looking forward to seeing you."],
      items: [
        D("Decí que disfrutás viajar", "", ["I enjoy traveling.", "I enjoy travelling."], "enjoy travel", "enjoy to"),
        D("Decí que querés aprender inglés", "", "I want to learn English.", "want to learn"),
        D("Decí que terminaste de trabajar", "", ["I finished working.", "I've finished working."], "finished working"),
        D("Decí que decidiste mudarte", "", ["I decided to move.", "I've decided to move."], "decided to move"),
        D("Preguntá si le molesta esperar", "", "Do you mind waiting?", "mind waiting"),
        D("Decí que sos bueno cocinando", "", ["I'm good at cooking.", "I am good at cooking."], "good at cooking"),
        D("Decí que tenés muchas ganas de verla", "", ["I'm looking forward to seeing you.", "I look forward to seeing you."], "forward to seeing"),
        D("Decí que dejaste de tomar café", "", ["I stopped drinking coffee.", "I quit drinking coffee.", "I gave up drinking coffee."], "(stopped|quit|gave up) drinking")
      ] },
    { id: "cond", title: "Condicionales", sub: "If it rains… If I had time…", level: "B1",
      rule: "Para algo posible: If + presente, will + verbo (If it rains, I'll stay home). Para algo imaginario: If + pasado, would + verbo (If I had time, I would travel). Con be se usa were: If I were you…",
      ex: ["If it rains, I'll stay home.", "If I had time, I'd travel more.", "If I were you, I'd take the job."],
      items: [
        D("Decí en inglés: si llueve, me quedo en casa", "", ["If it rains, I'll stay at home.", "If it rains, I'll stay home."], "if it rains i will stay"),
        D("Decí en inglés: si llegás tarde, te esperamos", "", ["If you're late, we'll wait for you.", "If you are late, we will wait for you."], "if you are late we will wait"),
        D("Decí en inglés: si tuviera tiempo, viajaría más", "", ["If I had more time, I would travel more.", "If I had time, I'd travel more."], "if i had (more )?time i would travel"),
        D("Decí en inglés: si ganara la lotería, me compraría una casa", "", ["If I won the lottery, I would buy a house.", "If I won the lottery, I'd buy a house."], "if i won the lottery i would buy"),
        D("Aconsejá: si fuera vos, aceptaría el trabajo", "", ["If I were you, I would take the job.", "If I were you, I'd accept the job."], "if i (were|was) you i would (accept|take)"),
        D("Decí en inglés: si estudiás, vas a aprobar", "", ["If you study, you'll pass the exam.", "If you study, you will pass."], "if you study you will pass"),
        D("Preguntá qué haría si perdiera el teléfono", "", "What would you do if you lost your phone?", "what would you do if you lost"),
        D("Decí en inglés: si no me apuro, pierdo el tren", "", ["If I don't hurry, I'll miss the train.", "If I do not hurry, I will miss the train."], "if i do not hurry i will miss")
      ] },
    { id: "passive", title: "Voz pasiva", sub: "El «se» del castellano en inglés", level: "B1",
      rule: "Cuando importa qué pasó y no quién lo hizo: be + participio. My bike was stolen (me robaron la bici). English is spoken here (acá se habla inglés). Es la forma natural de decir muchas cosas que en castellano van con «se».",
      ex: ["My bike was stolen.", "Breakfast is included.", "The meeting was canceled."],
      items: [
        D("Decí que te robaron la bici", "", ["My bike was stolen.", "My bike has been stolen."], "bike (was|has been) stolen"),
        D("Decí que acá se habla inglés", "", "English is spoken here.", "is spoken"),
        D("Decí que el puente se construyó en 1950", "", "The bridge was built in 1950.", "was built"),
        D("Decí que se canceló la reunión", "", ["The meeting was canceled.", "The meeting has been canceled."], "(was|has been) cancel"),
        D("Decí que el desayuno está incluido", "", "Breakfast is included.", "is included"),
        D("Decí que el paquete se entrega mañana", "", "The package will be delivered tomorrow.", "(will be|is being|is going to be) delivered"),
        D("Pasalo a pasiva", "Someone cleans the office every day.", "The office is cleaned every day.", "is cleaned"),
        D("Decí que te invitaron a una fiesta", "", ["I was invited to a party.", "I've been invited to a party."], "(was|have been) invited")
      ] },
    { id: "errors", title: "Los errores clásicos", sub: "Lo que más delata al hispanohablante", level: "A2+",
      rule: "Son los errores que más delatan a quien piensa en castellano: people is, I have 30 years, I am agree, depend of, explain me. Corregirlos hace que tu inglés suene natural de inmediato.",
      ex: ["People are very friendly.", "I'm 40.", "It depends on the price."],
      items: [
        D("Corregí la frase", "People is very friendly.", "People are very friendly.", "people are"),
        D("Corregí la frase", "I have 40 years.", ["I'm 40.", "I'm 40 years old."], "i am (40|forty)", "i have (40|forty)"),
        D("Corregí la frase", "I am agree with you.", "I agree with you.", "agree with you", "am agree"),
        D("Corregí la frase", "It depends of the price.", "It depends on the price.", "depends on"),
        D("Corregí la frase", "Can you explain me this?", ["Can you explain this to me?", "Could you explain this to me?"], "explain (this|it) to me"),
        D("Corregí la frase", "I am boring at home.", ["I'm bored at home.", "I am bored at home."], "bored", "boring"),
        D("Corregí la frase", "She have a car.", "She has a car.", "she has"),
        D("Corregí la frase", "I didn't went to work.", ["I didn't go to work.", "I did not go to work."], "did not go", "did not went")
      ] }
  ];

  /* ================= VOCABULARIO ================= */
  const W = (en, es, ex) => ({ en, es, ex });
  const VOCAB = [
    { id: "work", title: "Trabajo y oficina", level: "A2", words: [
      W("meeting", "reunión", "We have a meeting at ten."), W("deadline", "fecha límite", "The deadline is on Friday."), W("coworker", "compañero de trabajo", "My coworker helped me with the report."),
      W("boss", "jefe", "My boss is on vacation this week."), W("salary", "sueldo", "The salary is good, but the hours are long."), W("schedule", "agenda, horario", "Let me check my schedule."),
      W("task", "tarea", "I have three tasks for today."), W("report", "informe", "I'm writing the monthly report."), W("raise", "aumento de sueldo", "She asked for a raise."),
      W("hire", "contratar", "We need to hire a designer."), W("fire", "despedir", "They fired two people last month."), W("quit", "renunciar", "He quit his job to travel."),
      W("apply for", "postularse a", "I applied for a job in London."), W("skills", "habilidades", "Communication skills are very important."), W("customer", "cliente", "The customer wants a refund."),
      W("budget", "presupuesto", "We don't have the budget for that.")] },
    { id: "comms", title: "Comunicación y medios", level: "B1", words: [
      W("campaign", "campaña", "The campaign starts next week."), W("audience", "público", "Who is the audience for this post?"), W("reach", "alcance", "The video had a huge reach."),
      W("engagement", "interacción", "Engagement was higher on Instagram."), W("post", "publicación", "I'll schedule the post for tomorrow."), W("headline", "titular", "The headline needs to be shorter."),
      W("press release", "comunicado de prensa", "We sent the press release this morning."), W("spokesperson", "vocero", "The spokesperson answered every question."), W("draft", "borrador", "Can you check my draft?"),
      W("feedback", "devolución, comentarios", "Thanks for the feedback."), W("launch", "lanzamiento", "The launch was a success."), W("trend", "tendencia", "This trend won't last long."),
      W("share", "compartir", "Thousands of people shared the video."), W("followers", "seguidores", "The account has two million followers."), W("insight", "dato clave, conclusión", "The survey gave us great insights."),
      W("statement", "declaración, comunicado", "The minister made a statement.")] },
    { id: "travel", title: "Viajes", level: "A2", words: [
      W("flight", "vuelo", "Our flight leaves at six."), W("luggage", "equipaje", "How much luggage can I take?"), W("boarding pass", "tarjeta de embarque", "Here's my boarding pass."),
      W("delay", "demora", "There's a two-hour delay."), W("layover", "escala", "We have a layover in Miami."), W("round trip", "ida y vuelta", "A round trip ticket, please."),
      W("aisle seat", "asiento de pasillo", "I'd prefer an aisle seat."), W("customs", "aduana", "We went through customs quickly."), W("booking", "reserva", "I have a booking for two nights."),
      W("sightseeing", "pasear, hacer turismo", "We went sightseeing all day."), W("guided tour", "visita guiada", "The guided tour starts at noon."), W("souvenir", "recuerdo", "I bought a souvenir for my mom."),
      W("rent a car", "alquilar un auto", "Let's rent a car for the weekend."), W("check in", "registrarse", "You can check in after three."), W("passport", "pasaporte", "Don't forget your passport."),
      W("jet lag", "desfase horario", "I still have jet lag.")] },
    { id: "city", title: "La ciudad", level: "A2", words: [
      W("neighborhood", "barrio", "I live in a quiet neighborhood."), W("downtown", "centro", "Let's meet downtown."), W("block", "cuadra", "It's two blocks from here."),
      W("corner", "esquina", "There's a café on the corner."), W("traffic light", "semáforo", "Turn left at the traffic light."), W("sidewalk", "vereda", "The sidewalk is very narrow."),
      W("crosswalk", "senda peatonal", "Cross at the crosswalk."), W("subway", "subte", "The subway is faster than the bus."), W("bus stop", "parada de colectivo", "The bus stop is across the street."),
      W("parking lot", "estacionamiento", "The parking lot is full."), W("building", "edificio", "My office is in that building."), W("square", "plaza", "The square is full of people."),
      W("bridge", "puente", "Walk across the bridge."), W("rush hour", "hora pico", "Avoid the subway at rush hour."), W("nearby", "cerca", "Is there a pharmacy nearby?"),
      W("straight ahead", "derecho", "Go straight ahead for two blocks.")] },
    { id: "home", title: "La casa", level: "A2", words: [
      W("rent", "alquiler", "The rent is due on the first."), W("landlord", "dueño, propietario", "The landlord fixed the heater."), W("bedroom", "dormitorio", "The apartment has two bedrooms."),
      W("sink", "pileta, bacha", "The kitchen sink is blocked."), W("fridge", "heladera", "There's nothing in the fridge."), W("washing machine", "lavarropas", "The washing machine is broken."),
      W("stove", "cocina, hornalla", "Turn off the stove."), W("closet", "placard", "The closet is full of clothes."), W("furniture", "muebles", "The furniture is new."),
      W("bills", "facturas, servicios", "Are the bills included?"), W("laundry", "ropa para lavar", "I have to do the laundry."), W("mess", "desorden, lío", "Sorry about the mess."),
      W("neighbor", "vecino", "My neighbor is very friendly."), W("move", "mudarse", "We're moving next month."), W("lease", "contrato de alquiler", "The lease is for two years."),
      W("leak", "pérdida de agua", "There's a leak in the bathroom.")] },
    { id: "food", title: "Comida", level: "A2", words: [
      W("starter", "entrada", "Let's share a starter."), W("main course", "plato principal", "For the main course, I'll have the fish."), W("dessert", "postre", "No dessert for me, thanks."),
      W("check", "cuenta", "Could we get the check, please?"), W("tip", "propina", "Is the tip included?"), W("spicy", "picante", "Is it very spicy?"),
      W("raw", "crudo", "The chicken is still raw."), W("well done", "bien cocido", "I'd like my steak well done."), W("rare", "jugoso", "He likes his steak rare."),
      W("grilled", "a la parrilla", "I'll have the grilled chicken."), W("beef", "carne de vaca", "Argentina is famous for its beef."), W("sparkling water", "agua con gas", "A bottle of sparkling water, please."),
      W("takeout", "comida para llevar", "Let's get takeout tonight."), W("refill", "volver a llenar", "Can I get a refill?"), W("vegetarian", "vegetariano", "Do you have vegetarian options?"),
      W("delicious", "riquísimo", "This is delicious.")] },
    { id: "health", title: "Salud", level: "A2+", words: [
      W("appointment", "turno", "I have a doctor's appointment."), W("headache", "dolor de cabeza", "I have a terrible headache."), W("sore throat", "dolor de garganta", "I woke up with a sore throat."),
      W("fever", "fiebre", "She has a high fever."), W("cough", "tos", "This cough won't go away."), W("prescription", "receta", "You need a prescription for this."),
      W("painkiller", "analgésico", "Take a painkiller and rest."), W("allergic", "alérgico", "I'm allergic to cats."), W("injury", "lesión", "He's out with a knee injury."),
      W("get better", "mejorarse", "I hope you get better soon."), W("check-up", "control", "I go for a check-up every year."), W("symptoms", "síntomas", "What are your symptoms?"),
      W("insurance", "seguro médico, obra social", "Does your insurance cover this?"), W("sick leave", "licencia por enfermedad", "She's on sick leave this week."), W("rest", "descansar", "You need to rest for a few days."),
      W("dizzy", "mareado", "I feel a bit dizzy.")] },
    { id: "feel", title: "Emociones y carácter", level: "B1", words: [
      W("proud", "orgulloso", "I'm really proud of my team."), W("worried", "preocupado", "I'm worried about the deadline."), W("excited", "entusiasmado", "I'm so excited about the trip."),
      W("disappointed", "decepcionado", "I was disappointed with the results."), W("embarrassed", "avergonzado", "I was so embarrassed."), W("upset", "molesto, mal", "She's upset about the news."),
      W("relieved", "aliviado", "I was relieved when it was over."), W("stressed", "estresado", "Everyone is stressed this week."), W("confident", "seguro de sí", "Be confident when you speak."),
      W("shy", "tímido", "He's shy at first."), W("friendly", "amable, simpático", "The staff were really friendly."), W("funny", "gracioso", "She's the funniest person I know."),
      W("lazy", "vago", "I feel lazy on Sundays."), W("hard-working", "trabajador", "He's very hard-working."), W("grateful", "agradecido", "I'm grateful for your help."),
      W("annoyed", "fastidiado, irritado", "I'm a bit annoyed with him.")] },
    { id: "money", title: "Plata y compras", level: "A2+", words: [
      W("price", "precio", "The price includes taxes."), W("discount", "descuento", "Is there a discount for cash?"), W("receipt", "ticket, comprobante", "Can I have a receipt?"),
      W("refund", "reembolso", "I'd like a refund, please."), W("cash", "efectivo", "I don't have any cash."), W("change", "vuelto", "Keep the change."),
      W("afford", "poder pagar", "I can't afford a new car."), W("save", "ahorrar", "I'm saving for a trip."), W("spend", "gastar", "We spent too much money."),
      W("bargain", "ganga", "It was a real bargain."), W("on sale", "rebajado", "These shoes are on sale."), W("fee", "cargo, comisión", "There's a small fee for cards."),
      W("deposit", "seña, depósito", "You have to pay a deposit."), W("loan", "préstamo", "They gave us a loan for the house."), W("rip-off", "afano, estafa de precio", "Twenty dollars for a coffee? What a rip-off!"),
      W("worth it", "vale la pena", "It's expensive, but it's worth it.")] },
    { id: "free", title: "Tiempo libre", level: "A2", words: [
      W("hang out", "juntarse, pasar el rato", "Let's hang out this weekend."), W("go out", "salir", "Do you want to go out tonight?"), W("stay in", "quedarse en casa", "I'm staying in tonight."),
      W("barbecue", "asado", "We're having a barbecue on Sunday."), W("match", "partido", "Did you watch the match?"), W("team", "equipo", "Which team do you support?"),
      W("hiking", "caminatas, senderismo", "We went hiking in the mountains."), W("concert", "recital", "The concert was amazing."), W("series", "serie", "I'm watching a great series."),
      W("gym", "gimnasio", "I go to the gym three times a week."), W("free time", "tiempo libre", "What do you do in your free time?"), W("plans", "planes", "Do you have any plans for Saturday?"),
      W("relax", "relajarse", "I just want to relax."), W("beach", "playa", "We spent the day at the beach."), W("board game", "juego de mesa", "We played board games all night."),
      W("road trip", "viaje en auto", "We did a road trip through Patagonia.")] },
    { id: "phrasal1", title: "Phrasal verbs 1", level: "B1", words: [
      W("get up", "levantarse", "I get up at seven."), W("give up", "rendirse, dejar", "Don't give up!"), W("find out", "averiguar, enterarse", "I found out yesterday."),
      W("look for", "buscar", "I'm looking for my keys."), W("look after", "cuidar", "Can you look after my dog?"), W("pick up", "pasar a buscar", "I'll pick you up at eight."),
      W("turn on", "prender", "Turn on the lights, please."), W("turn off", "apagar", "Turn off your phone."), W("come back", "volver", "When are you coming back?"),
      W("run out of", "quedarse sin", "We ran out of coffee."), W("set up", "armar, organizar", "Can you set up the meeting?"), W("put off", "posponer", "Don't put it off until tomorrow."),
      W("call back", "devolver la llamada", "I'll call you back later."), W("check out", "mirar, chusmear", "Check out this video."), W("work out", "entrenar; resolver", "I work out every morning."),
      W("go on", "seguir; pasar", "What's going on?")] },
    { id: "phrasal2", title: "Phrasal verbs 2", level: "B1+", words: [
      W("get along", "llevarse bien", "I get along with my coworkers."), W("catch up", "ponerse al día", "Let's catch up over coffee."), W("figure out", "darse cuenta, resolver", "I can't figure out this problem."),
      W("show up", "aparecer, llegar", "He showed up two hours late."), W("take off", "despegar; sacarse", "The plane took off on time."), W("break down", "romperse (una máquina)", "My car broke down on the highway."),
      W("fill out", "completar (un formulario)", "Please fill out this form."), W("hang up", "cortar (el teléfono)", "Don't hang up!"), W("look forward to", "esperar con ganas", "I'm looking forward to the trip."),
      W("deal with", "ocuparse de, lidiar con", "I'll deal with the client."), W("come up with", "ocurrírsele", "She came up with a great idea."), W("sort out", "resolver, arreglar", "We need to sort this out today."),
      W("bring up", "sacar (un tema)", "Don't bring up politics at dinner."), W("point out", "señalar", "He pointed out a few mistakes."), W("go over", "repasar", "Let's go over the plan again."),
      W("carry on", "seguir, continuar", "Carry on, I'm listening.")] },
    { id: "false", title: "Falsos amigos", level: "B1", words: [
      W("actually", "en realidad (no «actualmente»)", "Actually, I'm from Córdoba."), W("currently", "actualmente", "I'm currently working from home."), W("embarrassed", "avergonzado (no «embarazada»)", "I was really embarrassed."),
      W("pregnant", "embarazada", "My sister is pregnant."), W("assist", "ayudar (no «asistir»)", "Can I assist you?"), W("attend", "asistir a", "I attended the conference."),
      W("carpet", "alfombra (no «carpeta»)", "The carpet is new."), W("folder", "carpeta", "The file is in the blue folder."), W("library", "biblioteca (no «librería»)", "I study at the library."),
      W("bookstore", "librería", "There's a great bookstore downtown."), W("sensible", "sensato (no «sensible»)", "That's a sensible decision."), W("realize", "darse cuenta (no «realizar»)", "I didn't realize it was so late."),
      W("exit", "salida (no «éxito»)", "Where is the exit?"), W("success", "éxito", "The launch was a success."), W("career", "carrera profesional", "She has a great career in marketing."),
      W("argument", "discusión, pelea", "They had an argument about money.")] },
    { id: "connect", title: "Conectores para hablar mejor", level: "B1+", words: [
      W("however", "sin embargo", "It's expensive. However, it's worth it."), W("although", "aunque", "Although it was late, we kept working."), W("therefore", "por lo tanto", "It's raining. Therefore, we'll stay in."),
      W("meanwhile", "mientras tanto", "Meanwhile, the team kept working."), W("besides", "además", "Besides, it's too late to call."), W("instead", "en cambio, en lugar de eso", "Let's take the train instead."),
      W("unless", "a menos que", "I'll go unless it rains."), W("otherwise", "si no, de lo contrario", "Hurry up, otherwise we'll be late."), W("anyway", "de todos modos", "Anyway, let's get started."),
      W("eventually", "al final, con el tiempo", "Eventually, we found the hotel."), W("so far", "hasta ahora", "So far, so good."), W("as soon as", "apenas, en cuanto", "Call me as soon as you arrive."),
      W("while", "mientras", "I listen to podcasts while I cook."), W("in fact", "de hecho", "In fact, it was my idea."), W("by the way", "por cierto", "By the way, I loved your post."),
      W("on the other hand", "por otro lado", "On the other hand, it's very far.")] }
  ];

  /* ================= EL CURSO: 24 clases en 4 unidades ================= */
  /* Cada paso: [tipo, id]. Tipos: gram, voc, sound, conv, mis, read, tool (eco, num, spell, stress, into, cs, check, repaso, dial). */
  const L = (title, goal, steps) => ({ title, goal, steps });
  const COURSE = [
    { unit: "Arrancar a hablar", lessons: [
      L("Presentarte", "Decir quién sos, de dónde sos y a qué te dedicás.", [["gram", "pres3"], ["voc", "work"], ["sound", "ih_iy"], ["conv", "meet"], ["read", "interview"]]),
      L("Tu rutina", "Preguntar bien y contar cómo es tu semana.", [["gram", "questions"], ["voc", "free"], ["sound", "ae"], ["conv", "weekend"], ["read", "podcast"]]),
      L("En el café", "Pedir y pagar sin sonar a traducción.", [["gram", "errors"], ["voc", "food"], ["sound", "schwa"], ["conv", "cafe"], ["tool", "num"]]),
      L("Por la ciudad", "Preguntar cómo llegar y entender indicaciones.", [["gram", "there"], ["voc", "city"], ["sound", "th"], ["conv", "street"], ["read", "subway"]]),
      L("Pedir y aconsejar", "Pedir favores con cortesía y dar consejos.", [["gram", "modals"], ["voc", "home"], ["sound", "v_b"], ["mis", "m_neighbor"], ["tool", "spell"]]),
      L("Contar lo que hiciste", "Contar una anécdota en pasado sin trabarte.", [["gram", "past"], ["voc", "feel"], ["sound", "ed"], ["conv", "gen:story:trip"], ["read", "lisbon"]])
    ] },
    { unit: "Moverte por el mundo", lessons: [
      L("En el aeropuerto", "Pasar migraciones y entender anuncios.", [["gram", "future"], ["voc", "travel"], ["sound", "r"], ["conv", "airport"], ["read", "airport"]]),
      L("En el hotel", "Hacer el check-in y resolver problemas.", [["tool", "eco"], ["voc", "phrasal1"], ["sound", "h"], ["mis", "m_hotel"], ["read", "hotelvm"]]),
      L("De compras", "Comparar opciones, preguntar precios y devolver algo.", [["gram", "compar"], ["voc", "money"], ["sound", "uh_uw"], ["conv", "shop"], ["tool", "num"]]),
      L("Comer afuera", "Reservar, pedir y quejarte con educación.", [["tool", "stress"], ["voc", "false"], ["sound", "z_s"], ["conv", "restaurant"], ["mis", "m_table"]]),
      L("Imprevistos", "Contar qué pasó cuando algo sale mal.", [["gram", "passive"], ["voc", "health"], ["sound", "sh_ch"], ["conv", "theft"], ["read", "clinic"]]),
      L("Chequeo de mitad", "Medir tu nivel y repasar lo aprendido.", [["tool", "check"], ["tool", "repaso"], ["conv", "flight"], ["read", "weather"]])
    ] },
    { unit: "Trabajo en inglés", lessons: [
      L("La entrevista", "Hablar de tu experiencia en una entrevista.", [["gram", "perfect"], ["voc", "comms"], ["sound", "dh"], ["conv", "jobint"], ["read", "update"]]),
      L("Reuniones por Zoom", "Participar, interrumpir bien y pedir que repitan.", [["tool", "cs"], ["voc", "phrasal2"], ["sound", "y"], ["conv", "meeting"], ["conv", "bosscall"]]),
      L("Presentar resultados", "Explicar números y conclusiones.", [["gram", "ing"], ["voc", "connect"], ["sound", "ptk"], ["conv", "pitch"], ["conv", "numbersmeeting"]]),
      L("Dar feedback", "Opinar, sugerir y no estar de acuerdo con tacto.", [["gram", "cond"], ["tool", "into"], ["sound", "s_cluster"], ["conv", "feedback"], ["read", "social"]]),
      L("Una crisis en redes", "Reaccionar rápido y explicar qué se hace.", [["tool", "dial"], ["voc", "comms"], ["sound", "ng"], ["conv", "crisis"], ["mis", "m_press"]]),
      L("Networking", "Presentarte en un evento y sostener la charla.", [["tool", "eco"], ["voc", "phrasal2"], ["sound", "ou"], ["conv", "networking"], ["conv", "career"]])
    ] },
    { unit: "Hablar con soltura", lessons: [
      L("Opinar", "Dar tu opinión con argumentos.", [["conv", "gen:opinion:remote"], ["voc", "connect"], ["tool", "stress"], ["conv", "disagree"], ["read", "podcast"]]),
      L("Negociar", "Pedir condiciones y llegar a un acuerdo.", [["mis", "m_designer"], ["gram", "cond"], ["sound", "schwa"], ["conv", "supplier"], ["tool", "num"]]),
      L("Contar tu historia", "Hablar de un logro con detalles.", [["conv", "gen:story:proud"], ["gram", "past"], ["tool", "into"], ["conv", "dinner"], ["read", "match"]]),
      L("Las noticias", "Entender y resumir una noticia.", [["conv", "newsbrief"], ["gram", "passive"], ["tool", "cs"], ["conv", "press"], ["read", "museum"]]),
      L("Charlas largas", "Sostener una charla de varios minutos.", [["conv", "party"], ["conv", "britishslang"], ["tool", "eco"], ["mis", "m_expert"], ["tool", "repaso"]]),
      L("Chequeo final", "Ver cuánto avanzaste desde el principio.", [["tool", "check"], ["conv", "client"], ["mis", "m_candidate"], ["read", "update"]])
    ] }
  ];

  /* ================= CHEQUEO DE NIVEL ================= */
  const CHECK = {
    pron: ["I think this is the third time.", "We have a very big van.", "She wanted to know what happened.", "Please sit in this seat.", "I live here, but I want to leave.", "They thought the weather was better."],
    talk: [
      { en: "Tell me about your job. What do you do on a normal day?", es: "Contame de tu trabajo. ¿Qué hacés en un día normal?" },
      { en: "What did you do last weekend?", es: "¿Qué hiciste el último fin de semana?" },
      { en: "Describe your city to someone who has never been there.", es: "Describí tu ciudad para alguien que nunca fue." },
      { en: "What are your plans for next year?", es: "¿Qué planes tenés para el año que viene?" }
    ]
  };

  /* ================= DESAFÍOS DE LA SEMANA ================= */
  const CHALLENGES = [
    { id: "days", t: "Practicá 5 días", n: 5, ic: "flame" },
    { id: "mins", t: "Sumá 60 minutos", n: 60, ic: "spark" },
    { id: "conv", t: "Terminá 3 charlas o misiones", n: 3, ic: "chat" },
    { id: "ear", t: "Hacé 40 ejercicios de escucha", n: 40, ic: "ear" },
    { id: "pron", t: "Hacé 60 ejercicios de pronunciación", n: 60, ic: "mouth" },
    { id: "gram", t: "Completá 2 temas de gramática", n: 2, ic: "text" },
    { id: "voc", t: "Aprendé 30 palabras", n: 30, ic: "book" },
    { id: "rep", t: "Repasá 20 tarjetas", n: 20, ic: "repeat" }
  ];

  /* ================= MÁS CORRECCIONES PARA LAS CHARLAS ================= */
  const CV = G.VOZ_CONVOS;
  if (CV && Array.isArray(CV.FIXES)) {
    const MORE = { easy: "easier", cheap: "cheaper", big: "bigger", fast: "faster", good: "better", bad: "worse", hot: "hotter", nice: "nicer", small: "smaller", long: "longer", old: "older", young: "younger" };
    const age = CV.FIXES.find((f) => /^\\bi have \(\\d\+/.test(f.re.source));
    if (age) age.re = /\bi have (\d+|[a-z]+(?:-[a-z]+)?) years( old)?\b(?! (?:working|living|studying|here|in|of|experience))/i;
    CV.FIXES.push(
      { re: /\b(can|could|should|must|will|would|might) to (\w+)/i, fix: (m) => `${m[1]} ${m[2]}`, why: "Después de can, should, will o must el verbo va sin «to»." },
      { re: /\bdo you can\b/i, fix: () => "can you", why: "«Can» ya es auxiliar: Can you…?, no «Do you can…?»." },
      { re: /\bmore (easy|cheap|big|fast|good|bad|hot|nice|small|long|old|young)\b/i, fix: (m) => MORE[m[1].toLowerCase()], why: "Los adjetivos cortos forman el comparativo con -er: easier, cheaper, bigger." },
      { re: /\bthe (?:most|more) (easy|cheap|big|fast|good|bad|nice|small|old|young)\b/i, fix: (m) => "the " + { easy: "easiest", cheap: "cheapest", big: "biggest", fast: "fastest", good: "best", bad: "worst", nice: "nicest", small: "smallest", old: "oldest", young: "youngest" }[m[1].toLowerCase()], why: "Los adjetivos cortos forman el superlativo con -est: the biggest, the best." },
      { re: /\blisten (music|the radio|the song|this song|podcasts?|him|her|me|you|it)\b/i, fix: (m) => `listen to ${m[1]}`, why: "Se escucha «to» algo: listen to music." },
      { re: /\bdiscuss(?:ed|es|ing)? about\b/i, fix: (m) => m[0].replace(/ about$/i, ""), why: "«Discuss» va sin «about»: discuss the plan. «Talk about» sí lleva about." },
      { re: /\b(informations|advices|furnitures|homeworks|equipments|feedbacks|softwares|luggages|newses)\b/i, fix: (m) => m[1].replace(/s$/i, "").replace(/newse$/i, "news"), why: "Esa palabra no tiene plural en inglés: some information, some advice." },
      { re: /\bvery much (people|time|money|work|things)\b/i, fix: (m) => `a lot of ${m[1]}`, why: "«Mucha gente» es «a lot of people»; «very much» va al final o con verbos." },
      { re: /\bit'?s depends?\b/i, fix: () => "it depends", why: "Se dice «it depends», sin «is»." },
      { re: /\bfor to (\w+)/i, fix: (m) => `to ${m[1]}`, why: "Para expresar finalidad alcanza con «to»: I came to learn." },
      { re: /\breturn back\b/i, fix: () => "come back", why: "«Return» ya significa volver: return o come back, no los dos juntos." },
      { re: /\benter(?:ed)? (?:in|into) the (room|office|building|house|class)\b/i, fix: (m) => `went into the ${m[1]}`, why: "Se dice «enter the room» o «go into the room», sin «in»." },
      { re: /\bthe most of\b/i, fix: () => "most of", why: "«La mayoría de» es «most of», sin «the»." },
      { re: /\bi have (\d+|[a-z]+) years (working|living|studying)\b/i, fix: (m) => `I've been ${m[2]} for ${m[1]} years`, why: "Para lo que empezó antes y sigue: I've been working here for five years." },
      { re: /\bdidn'?t can\b/i, fix: () => "couldn't", why: "El pasado de «can't» es «couldn't»." },
      { re: /\bpeoples\b/i, fix: () => "people", why: "«People» ya es plural." },
      { re: /\bmake (a )?(sport|sports|exercise)\b/i, fix: (m) => m[2] === "exercise" ? "do exercise" : "do sports", why: "Los deportes y el ejercicio se «do» o se «play», no se «make»." },
      { re: /\bmake (a|my|the) (homework|job)\b/i, fix: (m) => `do ${m[1]} ${m[2]}`, why: "La tarea y el trabajo se «do»: do my homework." },
      { re: /\b(?:i'?m|i am) (?:very |really )?interesting in\b/i, fix: () => "I'm interested in", why: "Si algo te interesa, estás «interested»; «interesting» es lo que interesa." },
      { re: /\b(?:i'?m|i am) (?:very |really |so )?(exciting|boring|confusing|tiring)\b/i, fix: (m) => "I'm " + m[1].replace(/ing$/, "ed"), why: "Para cómo te sentís va -ed (excited, bored); -ing describe a la cosa." }
    );
  }

  G.VOZ_P4 = { GRAM, VOCAB, COURSE, CHECK, CHALLENGES };
})(typeof self !== "undefined" ? self : window);
