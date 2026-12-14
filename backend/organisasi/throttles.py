from rest_framework.throttling import AnonRateThrottle


class PesanMasukThrottle(AnonRateThrottle):
    scope = "pesan_masuk"