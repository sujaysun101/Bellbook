<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><title>Your stay at <?php echo e($booking->property->name); ?></title></head>
<body>
    <h1>Hello <?php echo e($booking->guest->name); ?></h1>
    <p>Your stay at <?php echo e($booking->property->name); ?> is <?php echo e($booking->status); ?>.</p>
    <p>Check in: <?php echo e($booking->check_in->toDateString()); ?><br>
       Check out: <?php echo e($booking->check_out->toDateString()); ?><br>
       Nights: <?php echo e($booking->nights()); ?></p>
    <p>This page is private to you. The link expires, so save these dates.</p>
</body>
</html>
<?php /**PATH /home/hatch/workspace/github-management/stack-rebuild-2026-12-19/builds/Bellbook/server/resources/views/guest/booking.blade.php ENDPATH**/ ?>