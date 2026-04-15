from datetime import date, timedelta
from app import app
from models import db
from models.user import User
from models.project import Project
from models.task import Task

def seed():
    with app.app_context():
        db.drop_all()
        db.create_all()

        users = [
            User(name="Anna Müller"),
            User(name="Lukas Steiner"),
            User(name="Sophie Wagner"),
            User(name="Daniel Hofer"),
            User(name="Julia Bauer"),
        ]
        db.session.add_all(users)
        db.session.commit()

        projects = [
            Project(
                name="EV Billing System Upgrade",
                description="Upgrade internal billing workflows for charging transactions and improve reporting consistency.",
                start_date=date.today() - timedelta(days=20),
                end_date=date.today() + timedelta(days=40),
                owner="Anna Müller"
            ),
            Project(
                name="Charging Station Rollout Planning",
                description="Coordinate timeline, responsibilities, and documentation for a new charging station rollout.",
                start_date=date.today() - timedelta(days=10),
                end_date=date.today() + timedelta(days=60),
                owner="Lukas Steiner"
            ),
            Project(
                name="Customer Support Portal Improvements",
                description="Track feature requests and process improvements for the support portal.",
                start_date=date.today() - timedelta(days=15),
                end_date=date.today() + timedelta(days=30),
                owner="Julia Bauer"
            ),
        ]
        db.session.add_all(projects)
        db.session.commit()

        tasks = [
            Task(
                title="Prepare project timeline",
                description="Create milestone-based implementation plan.",
                status="Done",
                priority="High",
                deadline=date.today() - timedelta(days=5),
                assignee="Anna Müller",
                project_id=projects[0].id
            ),
            Task(
                title="Review API dependencies",
                description="Check integration dependencies with finance systems.",
                status="In Progress",
                priority="High",
                deadline=date.today() + timedelta(days=5),
                assignee="Daniel Hofer",
                project_id=projects[0].id
            ),
            Task(
                title="Document reporting requirements",
                description="Collect KPI and reporting needs from stakeholders.",
                status="To Do",
                priority="Medium",
                deadline=date.today() + timedelta(days=8),
                assignee="Sophie Wagner",
                project_id=projects[0].id
            ),
            Task(
                title="Define rollout phases",
                description="Split rollout into planning, setup, testing, and launch.",
                status="Done",
                priority="High",
                deadline=date.today() - timedelta(days=2),
                assignee="Lukas Steiner",
                project_id=projects[1].id
            ),
            Task(
                title="Coordinate vendor meeting",
                description="Prepare agenda and align external partner availability.",
                status="In Progress",
                priority="Medium",
                deadline=date.today() + timedelta(days=3),
                assignee="Julia Bauer",
                project_id=projects[1].id
            ),
            Task(
                title="Track permit status",
                description="Monitor documentation progress for required approvals.",
                status="To Do",
                priority="High",
                deadline=date.today() - timedelta(days=1),
                assignee="Anna Müller",
                project_id=projects[1].id
            ),
            Task(
                title="Collect user feedback",
                description="Summarize user issues and requested improvements.",
                status="Done",
                priority="Low",
                deadline=date.today() - timedelta(days=4),
                assignee="Sophie Wagner",
                project_id=projects[2].id
            ),
            Task(
                title="Prioritize support portal fixes",
                description="Rank improvements based on business impact.",
                status="In Progress",
                priority="Medium",
                deadline=date.today() + timedelta(days=6),
                assignee="Daniel Hofer",
                project_id=projects[2].id
            ),
            Task(
                title="Prepare weekly status summary",
                description="Create summary for internal reporting meeting.",
                status="To Do",
                priority="Medium",
                deadline=date.today() + timedelta(days=2),
                assignee="Julia Bauer",
                project_id=projects[2].id
            ),
        ]
        db.session.add_all(tasks)
        db.session.commit()

        print("Database seeded successfully.")

if __name__ == "__main__":
    seed()