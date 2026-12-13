from rest_framework.throttling import AnonRateThrottle


class PesanThrottle(AnonRateThrottle):
    scope = "pesan"