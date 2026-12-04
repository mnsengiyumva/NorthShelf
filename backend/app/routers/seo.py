"""sitemap.xml and robots.txt, so search engines can find the public pages."""
from typing import Annotated

from fastapi import APIRouter, Depends, Response
from sqlalchemy import text
from sqlalchemy.engine import Connection

from ..config import settings
from ..db import get_conn

router = APIRouter(tags=["seo"])
Conn = Annotated[Connection, Depends(get_conn)]

LEARN_PATHS = [
    "/learn/recursion",
    "/learn/sorting",
    "/learn/graphs",
    "/learn/greedy",
    "/learn/dynamic-programming",
    "/learn/np-hardness",
    "/learn/derivatives",
    "/learn/limits",
    "/learn/integrals",
    "/learn/matrices",
    "/learn/systems-of-equations",
    "/learn/quadratics",
    "/learn/function-transformations",
    "/learn/trig-unit-circle",
    "/learn/exponentials-logs",
    "/learn/kinematics-graphs",
    "/learn/projectile-motion",
    "/learn/forces-incline",
    "/learn/energy-conservation",
    "/learn/circuits",
    "/learn/stoichiometry",
    "/learn/gas-laws",
    "/learn/chemical-equilibrium",
    "/learn/ph-titration",
    "/learn/reaction-kinetics",
    "/learn/rational-functions",
    "/learn/complex-numbers",
    "/learn/sequences-series",
    "/learn/normal-distribution",
    "/learn/bayes-theorem",
    "/learn/punnett-squares",
    "/learn/protein-synthesis",
    "/learn/hardy-weinberg",
    "/learn/population-growth",
    "/learn/enzyme-kinetics",
    "/learn/supply-demand",
    "/learn/elasticity",
    "/learn/taxes-surplus",
    "/learn/firm-costs",
    "/learn/spending-multiplier",
    "/learn/momentum-collisions",
    "/learn/calorimetry-hess",
    "/learn/gibbs-free-energy",
    "/learn/genetic-drift",
    "/learn/consumer-choice",
    "/learn/monopoly",
    "/learn/drag-motion",
    "/learn/oscillators",
    "/learn/rc-transients",
    "/learn/consecutive-reactions",
    "/learn/nernst-electrochemistry",
    "/learn/lotka-volterra",
    "/learn/hill-cooperativity",
    "/learn/game-theory",
    "/learn/solow-growth",
    "/learn/confidence-intervals",
    "/learn/dfa",
    "/learn/nfa-epsilon",
    "/learn/regular-expressions",
    "/learn/dfa-minimization",
    "/learn/pumping-lemma",
    "/learn/context-free-grammars",
    "/learn/pushdown-automata",
    "/learn/turing-machines",
    "/learn/high-school",
    "/learn/college",
    "/learn/university",
    "/learn/high-school/math-10",
    "/learn/high-school/functions-11",
    "/learn/high-school/advanced-functions-12",
    "/learn/high-school/physics-11",
    "/learn/high-school/physics-12",
    "/learn/high-school/chemistry-11",
    "/learn/high-school/chemistry-12",
    "/learn/high-school/biology-11",
    "/learn/high-school/biology-12",
    "/learn/high-school/economics-12",
    "/learn/college/college-algebra",
    "/learn/college/college-stats",
    "/learn/college/college-physics-mechanics",
    "/learn/college/college-chemistry",
    "/learn/college/college-biology",
    "/learn/college/college-micro",
    "/learn/college/college-macro",
    "/learn/university/calculus-1",
    "/learn/university/calculus-2",
    "/learn/university/linear-algebra",
    "/learn/university/statistics",
    "/learn/university/physics-mechanics",
    "/learn/university/physics-electricity",
    "/learn/university/general-chemistry",
    "/learn/university/intro-biology",
    "/learn/university/microeconomics",
    "/learn/university/macroeconomics",
    "/learn/university/data-structures",
    "/learn/university/algorithms",
    "/learn/university/theory-of-computation",
]
STATIC_PATHS = ["/", "/browse", "/learn", *LEARN_PATHS, "/about", "/support", "/contact"]
PRIVATE_PATHS = ["/admin", "/my-uploads", "/upload", "/login", "/signup",
                 "/forgot-password", "/reset-password", "/api/"]


def _base() -> str:
    return settings.public_url.rstrip("/")


@router.api_route("/robots.txt", methods=["GET", "HEAD"], include_in_schema=False)
def robots() -> Response:
    lines = ["User-agent: *"] + [f"Disallow: {p}" for p in PRIVATE_PATHS]
    lines.append(f"Sitemap: {_base()}/sitemap.xml")
    return Response("\n".join(lines) + "\n", media_type="text/plain")


@router.api_route("/sitemap.xml", methods=["GET", "HEAD"], include_in_schema=False)
def sitemap(conn: Conn) -> Response:
    # Only courses that are approved AND have at least one published material.
    rows = conn.execute(
        text(
            """
            SELECT c.id, max(m.created_at) AS updated
            FROM courses c JOIN materials m ON m.course_id = c.id
            WHERE c.status = 'approved' AND m.status = 'published'
            GROUP BY c.id ORDER BY c.id LIMIT 49000
            """
        )
    ).mappings().all()
    urls = [f"  <url><loc>{_base()}{p}</loc></url>" for p in STATIC_PATHS]
    for r in rows:
        urls.append(
            f"  <url><loc>{_base()}/courses/{r['id']}</loc>"
            f"<lastmod>{r['updated'].date().isoformat()}</lastmod></url>"
        )
    xml = (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + "\n".join(urls)
        + "\n</urlset>\n"
    )
    return Response(xml, media_type="application/xml")
