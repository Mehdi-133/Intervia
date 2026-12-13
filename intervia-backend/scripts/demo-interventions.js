// April 1 UTC gives the statistics scenario a repeatable reporting period.
const reportedAt = new Date("2025-04-01T09:00:00.000Z");
const minutesAfterReport = (minutes) => new Date(reportedAt.getTime() + minutes * 60_000);

const reports = [
  { site: 0, title: "Disjoncteur déclenché", duration: 30 },
  { site: 0, title: "Éclairage de l’atelier", duration: 90 },
  { site: 0, title: "Prise électrique en panne" },
  { site: 1, title: "Fuite sous le lavabo" },
  { site: 1, title: "Pression d’eau faible" },
  { site: 1, title: "Robinet bloqué" },
  { site: 3, title: "Tableau électrique à vérifier" },
  { site: 3, title: "Interrupteur hors service" },
  { site: 4, title: "Évacuation lente" },
  { site: 5, title: "Coupure électrique à Bouskoura" },
  { site: 2, title: "Réparation du dépôt historique", duration: 45 },
  { site: 4, title: "Pompe de circulation", assigned: true },
];

export function demoInterventions(sites, technician) {
  return reports.map(({ site, title, duration, assigned }, index) => {
    const { _id, owner, sector, location } = sites[site];
    const completedAt = duration === undefined ? undefined : minutesAfterReport(duration);
    const status = completedAt ? "completed" : assigned ? "assigned" : "reported";
    const history = [{ status: "reported", author: owner, date: reportedAt }];
    if (status !== "reported") {
      history.push({ status: "assigned", author: technician, date: minutesAfterReport(5) });
    }
    if (completedAt) {
      history.push(
        { status: "in_progress", author: technician, date: minutesAfterReport(10) },
        { status: "completed", author: technician, date: completedAt },
      );
    }

    return {
      _id: `ea4f53f8117d982b2e824${String(index + 1).padStart(3, "0")}`,
      title,
      description: `Signalement de démonstration · ${title}`,
      site: _id,
      client: owner,
      sector,
      location,
      technician: status === "reported" ? undefined : technician,
      status,
      completedAt,
      history,
      createdAt: reportedAt,
      updatedAt: history.at(-1).date,
    };
  });
}
