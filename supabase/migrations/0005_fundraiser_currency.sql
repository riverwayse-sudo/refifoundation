-- Multi-currency fundraising support.
--
-- Existing campaigns remain NGN-denominated. New campaigns may choose NGN or
-- USD. A campaign's progress total includes only verified donations in that
-- campaign's currency; currencies are never added together or converted using
-- an unverified exchange rate.
--
-- Apply after 0004_fundraisers.sql in the REFI Supabase project.

alter table public.fundraisers
  add column if not exists currency text not null default 'NGN'
  check (currency in ('NGN', 'USD'));

create or replace view public.fundraiser_totals as
select
  f.slug,
  f.title,
  f.organiser_name,
  f.game,
  f.target_minor,
  f.currency,
  f.status,
  f.created_at,
  coalesce(sum(d.amount_minor) filter (where d.currency = f.currency), 0)::bigint as total_minor,
  count(d.id) filter (where d.currency = f.currency)::integer as donation_count
from public.fundraisers f
left join public.donations d on d.fundraiser_slug = f.slug
group by f.id;

comment on view public.fundraiser_totals is
  'Confirmed donations per campaign, summed only in that campaign currency. NGN and USD are never combined.';
