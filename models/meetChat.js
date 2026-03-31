/**
 * Created by willwoo on 15/12/2016.
 */

'use strict';

var mysql_query = require('../mysql/mysql_query');
//洽谈列表
module.exports.getChats = function (meeting, callback) {
  mysql_query('select ta.meetChat, ta.`user`, tc.`name`, ta.abse, ifNull(td.compAlia, tc.compAlia) compAlia, te.portName, ' +
    'tb.m1fr, tb.m1to, ta.m1sc, tf1.`name` m1scName, tb.m2fr, tb.m2to, ta.m2sc, tf2.`name` m2scName, ' +
    'tb.m3fr, tb.m3to, ta.m3sc, tf3.`name` m3scName, tb.m4fr, tb.m4to, ta.m4sc, tf4.`name` m4scName, ' +
    'tb.m5fr, tb.m5to, ta.m5sc, tf5.`name` m5scName, tb.m6fr, tb.m6to, ta.m6sc, tf6.`name` m6scName, ' +
    'tb.m7fr, tb.m7to, ta.m7sc, tf7.`name` m7scName ' +
    'from wm_meetChat ta ' +
    'inner join wm_meeting tb on ta.meeting = tb.meeting ' +
    'left join wm_user tc on ta.user = tc.user ' +
    'left join wm_comp td on tc.comp = td.comp ' +
    'left join wm_port te on ifNull(td.port, tc.port) = te.port ' +
    'left join wm_user tf1 on ta.m1sc = tf1.`user` ' +
    'left join wm_user tf2 on ta.m2sc = tf2.`user` ' +
    'left join wm_user tf3 on ta.m3sc = tf3.`user` ' +
    'left join wm_user tf4 on ta.m4sc = tf4.`user` ' +
    'left join wm_user tf5 on ta.m5sc = tf5.`user` ' +
    'left join wm_user tf6 on ta.m6sc = tf6.`user` ' +
    'left join wm_user tf7 on ta.m7sc = tf7.`user` ' +
    'where ta.meeting = ?;', [meeting], callback);
};

//约谈
module.exports.callChat = function (user, meetChat, msci, callback) {
  if(!isNaN(msci)){
    //原用户
    mysql_query('select user, meeting from wm_meetChat where meetChat = ? and m' + msci + 'sc = 0;', [meetChat], function(err, result) {
      if (err || !result.length) {
        callback(true);
        return;
      }
      var mcer = result[0].user;
      var meeting = result[0].meeting;
      mysql_query('select user from wm_meetChat where user = ? and meeting = ? and m' + msci + 'sc = 0;', [user, meeting],
        function(err, result) {
          if (err || !result.length) {
            callback(true);
            return;
          }
          var mla = mcer + '_' + user;
          if (parseInt(user) > mcer){
            mla = user + '_' + mcer;
          }
          mysql_query('update wm_meetChat set m' + msci + 'sc = ?, m' + msci + 'la = ? where meetChat = ? and m' + msci + 'sc = 0;',
            [user, mla, meetChat], function(err) {
              if (!err) {
                mysql_query('update wm_meetChat set m' + msci + 'sc = ?, m' + msci + 'la = ? where user = ? and ' +
                  'meeting = ? and m' + msci + 'sc = 0;', [mcer, mla, meeting, user], callback);
              }
            });
        });
    });
  }
  else {
    callback(true);
  }
};