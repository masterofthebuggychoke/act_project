-- =====================================================================
-- Initial content. Only text the owner supplied — nothing invented.
-- Safe to re-run: skips categories/entries that already exist.
-- =====================================================================

insert into public.manual_categories (slug, title, subtitle, sort_order) values
  ('studying',  'Studying',          '공부할 때',     1),
  ('living',    'Living',            '생활적인 습관', 2),
  ('emotional', 'Emotional Balance', '감정적인 습관', 3)
on conflict (slug) do nothing;

with c as (select id, slug from public.manual_categories),
rows (slug, sort_order, title, body) as (values
  ('studying', 1, '처음 보는 내용을 접할 때',
$$처음 보는 내용은 당연히 이해하기 쉽지 않다.

나의 안 좋은 버릇은 잘 이해하지 못하면 마음이 급해져 제대로 읽지 못하고 여러 번 읽게 된다는 것이다. 그렇게 되면 또 마음이 급해져 공부하는 데 많은 시간을 투자하게 된다.

처음 읽을 때는 완벽하게 이해하려고 하지 말자. 큰 틀을 잘 잡고, 전체 내용의 30%만 이해하고 넘어가도 괜찮다.$$),
  ('studying', 2, '기본적으로 텍스트를 읽을 때',
$$절대로 글을 읽는 '눈'이 이해하고 있는 '머리'보다 빨리 지나쳐서는 안 된다.

물론 급하게 정리해야 할 때는 빠르게 읽는 것이 맞다. 하지만 무엇인가를 이해하고 내 지식으로 정리해야 하는 공부를 할 때는 항상 내 머리가 이해하고 진행하는 속도로 나아가야 한다.

단어 하나하나에 집중하기보다는 문장과 맥락을 통해 각 단어의 뜻을 이해하자.$$),
  ('studying', 3, '질문을 피하지 말자',
$$공부하다 보면 궁금한 것이 생겨도 질문을 머뭇거리게 되는 것 같다. 보통 머뭇거리게 되는 이유는 이 질문이 쓸데없는 것 같기 때문이다.

시험이 급박했을 때, 시험 전날이나 정말 급하게 정리를 해야 하는 순간이 아니라면, 내가 스스로 의문을 가졌던 것은 꼭 해결하고 가야 한다.

해결하지 않으면 앞으로의 내용에 집중이 잘되지 않고, 지식의 폭이 오히려 줄어들게 된다.

그리고 내가 질문을 했다는 것은 어떤 내용을 이해했기에 질문이라는 것도 하게 된 것이다. 그 질문을 해결함으로써 생긴 지식은 쉽게 잊히지 않는다.

그렇기에 앞으로는 질문을 꼭 잘 활용하자.$$),
  ('studying', 4, '하루 단위의 계획 세우기',
$$나는 큰 단위의 계획을 잘 세우지는 않지만, 앞으로는 꼭 하루 단위의 간단한 계획을 세우자.

계획을 세우지 않으면 너무 늘어지게 되고, 특히 프로젝트를 할 때 기한에 닥쳐서야 열심히 하게 된다.

하루하루 그 자체를 하나의 프로젝트라고 생각하고 꼭 계획을 세워야 한다.$$),
  ('living', 1, '잠은 푹 자자',
$$잠을 절대 간과해서는 안 된다.

공부 시간을 늘리기 위해 잠을 줄이는 것은 진짜 바보 같은 생각이다.$$),
  ('living', 2, '한 시간마다 꼭 환기하기',
$$내가 일할 때 가끔 같은 자리에 4~5시간 앉아 있을 때가 있다.

설령 그 모든 순간을 집중한다고 해도 꼭 가끔씩은 환기를 해주자.

자세도 고쳐 앉고, 물도 마시고, 바깥 공기도 마셔야 생각도 정리된다.$$),
  ('living', 3, '선택과 집중을 하자',
$$내 시간은 유한하고, 내 능력에는 한계가 있다.

모든 것을 잘할 수 없고, 모든 것을 완벽하게 해낼 수도 없다.

이 사실부터 받아들이고, 부족한 것은 부족한 대로 일단 일을 마무리하자.

절대 특정 일 때문에 다른 일들에 지장이 가면 안 된다.

무작정 열심히 하고 헌신하는 것이 답은 아니다. 나 자신을 잃어가면 안 된다.

나 자신을 잃어가는 순간, 노력과 헌신도 결국 오래가지 못하게 된다.$$),
  ('emotional', 1, '내가 할 수 있는 것과 없는 것을 구분하자',
$$가끔 나는 내가 통제할 수 없는 것들에 쏠려, 내가 통제할 수 있는 것들에 대한 통제마저 잃을 때가 있다.

지금 내가 할 수 있는 것들에 집중해야 한다.

1년 뒤의 일, 10년 뒤의 일.

아무리 고민해도 지금 당장 내가 할 수 없는 것들이라면, 지금 내가 할 수 있는 것에 집중하자.

보통 지금 내가 당장 할 수 있는 것들은 오늘 하루, 지금 내가 살아가고 있는 이 순간에 할 수 있는 단순한 일들이다.

그러한 일들을 잘 마무리해야 한다.$$)
)
insert into public.manual_entries (category_id, sort_order, title, body)
select c.id, r.sort_order, r.title, r.body
  from rows r join c on c.slug = r.slug
 where not exists (
   select 1 from public.manual_entries e where e.category_id = c.id and e.title = r.title);

-- CV: only the facts given in the brief (major and interests). Fill in the rest from the site.
insert into public.cv_items (section, title, organization, period, description, sort_order)
select 'education',
       'B.S. Mechanical Engineering · Double Major in Artificial Intelligence',
       '중앙대학교 Chung-Ang University', '', '', 1
 where not exists (select 1 from public.cv_items where section = 'education');
