-- Real cards are on the site now: remove the five demo cards created for testing
-- (short ids demo0001–demo0005, descriptions starting with "ДЕМО."; photos are /mock/*.svg from the site itself).
-- Photos, requests and other rows linked to these cards go with them (on delete cascade).
delete from public.animals
where short_id in ('demo0001', 'demo0002', 'demo0003', 'demo0004', 'demo0005');
