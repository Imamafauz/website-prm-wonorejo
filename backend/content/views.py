from django.utils import timezone
from rest_framework import filters, mixins, status, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import ValidationError
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.pagination import PageNumberPagination
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from drf_spectacular.utils import extend_schema

from .models import Agenda, Berita, Layanan, Pengurus, PesanMasuk, Profil, TautanTerkait
from .permissions import IsStaffMember
from .serializers import (
    AgendaSerializer,
    BeritaSerializer,
    LayananSerializer,
    PengurusSerializer,
    PesanMasukSerializer,
    ProfilSerializer,
    TandaiPesanSerializer,
    TautanTerkaitSerializer,
)
from .throttles import PesanMasukThrottle


class ProfilViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = ProfilSerializer
    permission_classes = (AllowAny,)

    def get_queryset(self):
        return Profil.objects.all()

    @extend_schema(responses=ProfilSerializer)
    def list(self, request, *args, **kwargs):
        profil = self.get_queryset().first()
        if profil is None:
            return Response(None)
        return Response(self.get_serializer(profil).data)


class PengurusViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Pengurus.objects.all()
    serializer_class = PengurusSerializer
    permission_classes = (AllowAny,)


class LayananViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Layanan.objects.all()
    serializer_class = LayananSerializer
    permission_classes = (AllowAny,)
    lookup_field = "slug"


class BeritaPagination(PageNumberPagination):
    page_size = 6


class BeritaPublikViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = BeritaSerializer
    permission_classes = (AllowAny,)
    lookup_field = "slug"
    pagination_class = BeritaPagination
    search_fields = ("judul", "isi")
    filter_backends = (filters.SearchFilter,)

    def get_queryset(self):
        return Berita.objects.sudah_terbit().order_by("-tanggal_terbit", "-id")


class AgendaViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = AgendaSerializer
    permission_classes = (AllowAny,)

    def get_queryset(self):
        waktu = self.request.query_params.get("waktu", "akan-datang")
        now = timezone.now()
        if waktu == "akan-datang":
            return Agenda.objects.filter(waktu_mulai__gte=now).order_by("waktu_mulai")
        if waktu == "selesai":
            return Agenda.objects.filter(waktu_mulai__lt=now).order_by("-waktu_mulai")
        raise ValidationError({"waktu": "Gunakan nilai 'akan-datang' atau 'selesai'."})


class TautanTerkaitViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = TautanTerkait.objects.all()
    serializer_class = TautanTerkaitSerializer
    permission_classes = (AllowAny,)


class PesanMasukPublikViewSet(mixins.CreateModelMixin, viewsets.GenericViewSet):
    queryset = PesanMasuk.objects.all()
    serializer_class = PesanMasukSerializer
    permission_classes = (AllowAny,)
    authentication_classes = ()
    throttle_classes = (PesanMasukThrottle,)


class KelolaBeritaViewSet(viewsets.ModelViewSet):
    queryset = Berita.objects.all().order_by("-tanggal_terbit", "-id")
    serializer_class = BeritaSerializer
    permission_classes = (IsStaffMember,)
    lookup_field = "slug"
    parser_classes = (JSONParser, FormParser, MultiPartParser)


class KelolaPesanViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = PesanMasuk.objects.all()
    serializer_class = PesanMasukSerializer
    permission_classes = (IsStaffMember,)

    @action(detail=True, methods=("patch",), url_path="tandai-dibaca")
    def tandai_dibaca(self, request, pk=None):
        pesan = self.get_object()
        serializer = TandaiPesanSerializer(pesan, data={"sudah_dibaca": True}, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(self.get_serializer(pesan).data, status=status.HTTP_200_OK)
