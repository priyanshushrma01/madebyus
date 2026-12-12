# Margin-first packaging: furniture becomes an add-on, greenery + styling + install is the core
tiers = {
 "Green Starter ₹9,999 — no visit, photo/video consult, 4 railing planters + 4 floor plants + lights + drip trays, self-install or 2-hr install": dict(price=9999,
   cost=((700+1000)+(2400)+(500)+(400), (1000+1600)+(3200)+(900)+(600)), labour=(500,900), transport=(400,700), visits=(0,0.3)),
 "Green Balcony ₹24,999 — grass/deck-tile floor, 6 statement plants in FRP, railing planters, lights, decor, drip/self-watering; no furniture": dict(price=24999,
   cost=(1600+4200+700+700+800+500, 2600+6000+1000+1400+1500+900), labour=(1600,2400), transport=(700,1100), visits=(1.5,2.5)),
 "Signature ₹44,999 — deck tiles, 7 plants, vertical/railing green, screening, lights, decor + 2-seater/bench": dict(price=44999,
   cost=(9000+5500+1500+6500+1500+1700+1800+800, 15000+8000+3000+9000+2500+2700+2800+1500), labour=(2500,3500), transport=(1000,1500), visits=(1.5,2.5)),
}
visit_cash=(400,800)
for name,t in tiers.items():
    p=t["price"]; other=p*0.06
    dlo=t["cost"][0]+t["labour"][0]+t["transport"][0]; dhi=t["cost"][1]+t["labour"][1]+t["transport"][1]
    glo=p-dhi-other; ghi=p-dlo-other
    vlo=visit_cash[0]*t["visits"][0]; vhi=visit_cash[1]*t["visits"][1]
    print(f"\n{name}\n  direct ₹{dlo:,}-{dhi:,}; GM ₹{glo:,.0f}-{ghi:,.0f} ({glo/p:.0%}-{ghi/p:.0%}); visit cash ₹{vlo:,.0f}-{vhi:,.0f}")
    for c in (2000,4000,7000): print(f"  after CAC ₹{c:,}: ₹{glo-vhi-c:,.0f} to ₹{ghi-vlo-c:,.0f}")
# price needed for 40% GM on the earlier full-scope BOM midpoints
for n,mid in (("Full-scope 40 sq ft incl. furniture",(14300+22700)/2),("Full-scope 50 sq ft WPC + sofa",(31800+49500)/2)):
    print(f"{n}: mid cost ₹{mid:,.0f} -> price for 40% GM ≈ ₹{mid/(1-0.40-0.06):,.0f}")
# care plan
for price,visits,cost in ((999,2,350),(1499,2,350),(1999,4,350)):
    c=visits*cost+150
    print(f"Care ₹{price}/mo, {visits} visits @ ₹{cost} + ₹150 consumables: margin ₹{price-c} ({(price-c)/price:.0%})")
