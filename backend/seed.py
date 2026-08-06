import sys
import os

sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from seed_50_manga import seed_50_manga

def seed_db():
    seed_50_manga()

if __name__ == "__main__":
    seed_db()
