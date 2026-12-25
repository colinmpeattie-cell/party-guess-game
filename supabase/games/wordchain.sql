-- Word Chain. Run after games.sql. Safe to run again, and on a live database.
-- The rules mirror src/games/wordchain/rules.ts, and the chains src/games/wordchain/chains.ts; change both together.
insert into public.games values ('wordchain', 2, 8, true) on conflict (id) do nothing;

-- The chains stay here: a phone only ever gets the letters that are open.
create table if not exists public.word_chains (id int primary key, words text not null);
alter table public.word_chains enable row level security;
revoke all on public.word_chains from anon, authenticated;
insert into public.word_chains values
  (0, 'CAMP FIRE WORK OUT SIDE WALK WAY'),
  (1, 'HOT DOG PARK BENCH PRESS PASS WORD'),
  (2, 'RAIN COAT CHECK POINT GUARD DOG HOUSE'),
  (3, 'SNOW BALL GAME NIGHT LIGHT HOUSE PARTY'),
  (4, 'SUN FLOWER POT HOLE PUNCH LINE UP'),
  (5, 'BOOK MARK DOWN TOWN HOUSE WORK SHOP'),
  (6, 'POP CORN DOG FOOD TRUCK STOP LIGHT'),
  (7, 'BUTTER CUP CAKE WALK IN LAW SUIT'),
  (8, 'EYE BALL PARK WAY SIDE SHOW TIME'),
  (9, 'TOOTH PICK UP BEAT BOX CAR WASH'),
  (10, 'FINGER PRINT OUT BREAK FAST FOOD COURT'),
  (11, 'WATER FALL BACK PACK RAT RACE CAR'),
  (12, 'AIR LINE UP TOWN HALL PASS PORT'),
  (13, 'JELLY FISH TANK TOP HAT TRICK SHOT'),
  (14, 'MOON WALK OUT FIELD TRIP WIRE TAP'),
  (15, 'HOME RUN DOWN HILL SIDE KICK BALL'),
  (16, 'BLACK BOARD GAME SHOW ROOM SERVICE DOG'),
  (17, 'APPLE SAUCE PAN CAKE BATTER UP GRADE'),
  (18, 'FOOT BALL POINT BLANK CHECK LIST PRICE'),
  (19, 'HAND SHAKE UP HILL TOP SECRET AGENT'),
  (20, 'HEAD BAND STAND STILL LIFE GUARD RAIL'),
  (21, 'ICE CREAM CHEESE CAKE POP STAR FISH'),
  (22, 'SPACE SHIP SHAPE SHIFT KEY BOARD WALK'),
  (23, 'KEY HOLE PUNCH BOWL CUT OFF SHORE'),
  (24, 'FREE WAY POINT OUT LAW SCHOOL BUS'),
  (25, 'BUS STOP WATCH DOG TAG TEAM WORK'),
  (26, 'ROAD TRIP OVER TIME ZONE OUT DOOR'),
  (27, 'PINE APPLE JUICE BOX OFFICE CHAIR LIFT'),
  (28, 'DOOR BELL PEPPER MINT TEA SPOON FEED'),
  (29, 'DAY DREAM BOAT HOUSE PLANT FOOD CHAIN'),
  (30, 'SAND BOX SPRING ROLL CALL BACK YARD'),
  (31, 'BACK FLIP PHONE CALL CENTER STAGE COACH'),
  (32, 'PILLOW FIGHT SONG BIRD BATH WATER MELON'),
  (33, 'BED ROCK STAR LIGHT HOUSE BOAT RIDE'),
  (34, 'CHEESE STICK FIGURE SKATE BOARD ROOM MATE'),
  (35, 'WILD CARD BOARD ROOM KEY CHAIN SAW'),
  (36, 'GRAND STAND UP RIGHT HAND WRITING DESK'),
  (37, 'CROSS WORD PLAY GROUND HOG WASH CLOTH'),
  (38, 'NIGHT CLUB SANDWICH BAG PIPE LINE DANCE'),
  (39, 'DANCE FLOOR LAMP POST CARD GAME PLAN'),
  (40, 'CREDIT CARD SHARK BITE SIZE UP SET'),
  (41, 'SEA FOOD FIGHT CLUB SODA CAN OPENER'),
  (42, 'SWEET HEART BREAK DANCE PARTY TIME OUT'),
  (43, 'TEA PARTY ANIMAL PRINT SHOP LIFT OFF'),
  (44, 'MASTER MIND SET BACK FIRE TRUCK DRIVER'),
  (45, 'STAIR CASE STUDY HALL WAY SIDE CAR'),
  (46, 'GOLD FISH NET WORK WEEK END ZONE'),
  (47, 'SILVER WARE HOUSE CAT NAP TIME LINE'),
  (48, 'CAT FISH STICK SHIFT KEY LIME JUICE'),
  (49, 'BULL FROG LEG DAY LIGHT SHOW CASE'),
  (50, 'WIND MILL STONE WALL PAPER CLIP ART'),
  (51, 'NEWS CAST AWAY GAME OVER NIGHT OWL'),
  (52, 'HONEY BEE HIVE MIND GAME FACE MASK'),
  (53, 'PAY DAY CARE PACKAGE DEAL BREAKER BOX'),
  (54, 'ZIP LINE DRIVE WAY OUT SIDE STEP'),
  (55, 'LIP SERVICE STATION WAGON WHEEL CHAIR MAN'),
  (56, 'SUPER STAR DUST PAN HANDLE BAR CODE'),
  (57, 'PIGGY BACK BONE DRY CLEAN UP DATE'),
  (58, 'HORSE SHOE BOX LUNCH BREAK EVEN NUMBER'),
  (59, 'GREEN TEA TIME OUT LET DOWN STREAM'),
  (60, 'HAIR SPRAY PAINT BRUSH OFF SET LIST'),
  (61, 'RATTLE SNAKE SKIN CARE FREE STYLE GUIDE'),
  (62, 'PUMPKIN PATCH WORK BOOK CLUB HOUSE GUEST'),
  (63, 'PEANUT BUTTER MILK SHAKE DOWN SIDE DISH'),
  (64, 'FIRST CLASS CLOWN FISH BOWL GAME DAY'),
  (65, 'MOVIE NIGHT TIME TABLE TENNIS COURT YARD'),
  (66, 'PHOTO COPY RIGHT SIDE DOOR STEP SISTER')
on conflict (id) do update set words = excluded.words;

-- The word at a place in the chain being played. Both count from 0.
create or replace function public._wordchain_word(p_code text, p_chain int, p_at int) returns text
language sql stable security definer set search_path = public as $$
  select split_part(w.words, ' ', p_at + 1) from word_chains w where w.id = (_hidden(p_code) -> 'chains' ->> p_chain)::int
$$;

create or replace function public._wordchain_begin(p_code text, p_data jsonb, p_chain int) returns void
language plpgsql security definer set search_path = public as $$
declare v_words jsonb;
begin
  -- The first word is open, the others show their first letter.
  select jsonb_agg(case when i = 0 then w else rpad(left(w, 1), length(w), '_') end order by i) into v_words
    from generate_series(0, 6) i, _wordchain_word(p_code, p_chain, i) w;
  update rooms set round = p_chain + 1 where code = p_code;
  perform _count_from_here(p_code);
  perform _set_step(p_code, 'reveal', p_chain || ':round', 3500, p_data || jsonb_build_object(
    'chain', p_chain, 'words', v_words, 'owners', '[null, null, null, null, null, null, null]'::jsonb, 'at', 1,
    'side', ((p_data ->> 'first')::int + p_chain) % 2, 'typist', null, 'last', null), '{}');
end $$;

-- The side's next typist who is still here. With a whole side gone there is no game left.
create or replace function public._wordchain_turn(p_code text, p_data jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare v_side int; v_ids jsonb; v_from int; v_n int; v_i int; v_player uuid; v_turn int;
begin
  v_side := (p_data ->> 'side')::int;
  v_ids := p_data -> 'sides' -> v_side;
  v_n := jsonb_array_length(v_ids);
  v_from := (p_data -> 'typed' ->> v_side)::int;
  for v_i in v_from .. v_from + v_n - 1 loop
    select id into v_player from players where room_code = p_code and id = (v_ids ->> (v_i % v_n))::uuid and _active(last_seen);
    if found then
      v_turn := (p_data ->> 'turn')::int + 1;
      perform _set_step(p_code, 'turn', v_turn || ':turn', 15000,
        jsonb_set(p_data, array['typed', v_side::text], to_jsonb(v_i + 1)) || jsonb_build_object('turn', v_turn, 'typist', v_player, 'last', null),
        array[v_player]);
      return;
    end if;
  end loop;
  perform _finish_game(p_code);
end $$;

create or replace function public._start_wordchain(p_code text, p_setup jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare v_chains jsonb := p_setup -> 'chains'; v_sides jsonb;
begin
  -- One test at a time: Postgres may run the parts of a single one in any order.
  if jsonb_typeof(v_chains) is distinct from 'array' or coalesce(p_setup ->> 'first', '') not in ('0', '1') then
    raise exception 'Wrong number of questions.';
  end if;
  if jsonb_array_length(v_chains) <> 4 or (select count(distinct w.id) from word_chains w where v_chains @> to_jsonb(w.id)) <> 4 then
    raise exception 'Wrong number of questions.';
  end if;
  perform _keep(p_code, null, jsonb_build_object('chains', v_chains));
  -- Every other player, in the order they joined.
  select jsonb_build_array(jsonb_agg(id order by n) filter (where n % 2 = 1), jsonb_agg(id order by n) filter (where n % 2 = 0)) into v_sides
    from (select id, row_number() over (order by seat) n from players where room_code = p_code) x;
  perform _wordchain_begin(p_code, jsonb_build_object('sides', v_sides, 'first', (p_setup ->> 'first')::int, 'score', '[0, 0]'::jsonb, 'typed', '[0, 0]'::jsonb, 'turn', 0), 0);
end $$;

create or replace function public._check_wordchain(p_code text, p_player uuid, p_move jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if jsonb_typeof(p_move) is distinct from 'string' or (p_move #>> '{}') !~ '^[A-Z]{1,12}$' then raise exception 'Bad choice.'; end if;
  return p_move;
end $$;

create or replace function public._next_wordchain(p_code text) returns void
language plpgsql security definer set search_path = public as $$
declare r rooms; d jsonb; v_chain int; v_at int; v_side int; v_word text; v_shown text; v_guess text; v_right boolean; v_lost boolean; v_open int;
begin
  select * into r from rooms where code = p_code;
  d := r.data;
  v_chain := (d ->> 'chain')::int;
  v_at := (d ->> 'at')::int;
  v_side := (d ->> 'side')::int;
  if r.phase = 'reveal' then
    perform _wordchain_turn(p_code, d);
  elsif r.phase = 'turn' then
    v_word := _wordchain_word(p_code, v_chain, v_at);
    v_shown := d -> 'words' ->> v_at;
    select move #>> '{}' into v_guess from moves where room_code = p_code and step = r.step;
    v_right := coalesce(v_guess = v_word, false);
    v_open := length(rtrim(v_shown, '_')) + 1;
    v_lost := not v_right and v_open >= length(v_word);
    if v_right then
      d := jsonb_set(jsonb_set(d, array['owners', v_at::text], to_jsonb(v_side)),
                     array['score', v_side::text], to_jsonb((d -> 'score' ->> v_side)::int + 1));
      perform _add_points(p_code, (select jsonb_object_agg(id, 1) from jsonb_array_elements_text(d -> 'sides' -> v_side) id));
    end if;
    d := jsonb_set(d, array['words', v_at::text], to_jsonb(case when v_right or v_lost then v_word else rpad(left(v_word, v_open), length(v_word), '_') end));
    perform _set_step(p_code, 'answer', (d ->> 'turn') || ':answer', case when v_right then 2000 when v_lost then 3400 else 2800 end,
      d || jsonb_build_object('last', jsonb_build_object('guess', v_guess, 'right', v_right, 'lost', v_lost)), '{}');
  elsif r.phase = 'answer' then
    v_right := (d -> 'last' ->> 'right')::boolean;
    v_lost := (d -> 'last' ->> 'lost')::boolean;
    -- The first word solved in the tiebreaker wins.
    if v_chain = 3 and v_right then perform _finish_game(p_code); return; end if;
    if not v_right then d := jsonb_set(d, '{side}', to_jsonb(1 - v_side)); end if;
    if not (v_right or v_lost) then
      perform _wordchain_turn(p_code, d);
    elsif v_at < 6 then
      perform _wordchain_turn(p_code, d || jsonb_build_object('at', v_at + 1));
    -- The last chain goes straight to the results, unless it's a tie.
    elsif v_chain = 3 or (v_chain = 2 and d -> 'score' -> 0 <> d -> 'score' -> 1) then
      perform _finish_game(p_code);
    else
      perform _set_step(p_code, 'leaderboard', v_chain || ':board', 5000, d, '{}');
    end if;
  else
    perform _wordchain_begin(p_code, d, v_chain + 1);
  end if;
end $$;

revoke execute on function public._wordchain_word(text, int, int), public._wordchain_begin(text, jsonb, int), public._wordchain_turn(text, jsonb),
  public._start_wordchain(text, jsonb), public._check_wordchain(text, uuid, jsonb), public._next_wordchain(text)
  from public, anon, authenticated;
