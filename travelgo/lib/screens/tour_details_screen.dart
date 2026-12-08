import 'place_details_screen.dart';

class TourDetailsScreen extends PlaceDetailsScreen {
  const TourDetailsScreen({super.key, required Map<String, dynamic> tour})
    : super(kind: 'tours', item: tour);
}
