
'use strict';

var mysql_query = require('../mysql/mysql_query');

//获取会议列表
module.exports.getMeetings = function (userName, callback) {
  mysql_query('select ta.meeting meet, ta.name, ta.addr, ta.tifr, ta.tito, tb.meetChat from wm_meeting ta left join ( ' +
    'select ta.meetChat, ta.meeting from wm_meetChat ta inner join wm_user tb on ta.user = tb.user where (tb.userAcco = ' +
    '? or (tb.mobiBind = 1 and tb.mobi = ?)) and ifNull(abse, 0) = 0) tb on ta.meeting = tb.meeting order by ta.tifr desc;',
    [userName, userName], callback);
};

//加入会议
module.exports.joinMeeting = function (user, meeting, callback) {
  mysql_query('insert into wm_meetChat(user, meeting, abse, m1sc, m2sc, m3sc, m4sc, m5sc, m6sc, m7sc) ' +
    'values(?, ?, 0, 0, 0, 0, 0, 0, 0, 0);', [user, meeting], callback);
};

//缺席会议
module.exports.abseMeeting = function (user, meeting, callback) {
  mysql_query('update wm_meetChat set abse = 1 where user = ? and meeting = ?;', [user, meeting], callback);
};