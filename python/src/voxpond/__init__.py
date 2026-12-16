"""Python client for the Voxpond API."""

from .catalog import OPERATIONS, PROVIDERS, find_operation
from .client import DEFAULT_BASE_URL, VERSION, Voxpond
from .errors import VoxpondError

__all__ = [
    "DEFAULT_BASE_URL",
    "OPERATIONS",
    "PROVIDERS",
    "VERSION",
    "Voxpond",
    "VoxpondError",
    "find_operation",
]
__version__ = VERSION
