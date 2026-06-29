import sys
from pathlib import Path

# Resolve project root path and append to sys.path
# This ensures absolute module imports like `from app...` work perfectly in serverless functions
project_root = Path(__file__).resolve().parents[2]
if str(project_root) not in sys.path:
    sys.path.insert(0, str(project_root))

from app.main import app
